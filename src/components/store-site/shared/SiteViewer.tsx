"use client";

import {
  CSSProperties,
  PointerEvent,
  createElement,
  useEffect,
  useRef,
  useState,
} from "react";

import { SyncOutlined } from "@ant-design/icons";

import {
  IStoreSiteViewer,
  hasViewerContent,
} from "../../../shared/business/store-sites/store-site-viewer";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import { getImageUrl } from "../../../shared/utils/images/images-url";
import styles from "./SiteViewer.module.css";
import useSiteT from "./useSiteT";

const Mode = StoreSitesEnum.ViewerMode;

/** How long after the visitor lets go it turns by itself again. */
const RESUME_MS: number = 2500;

/** The angle a card starts at: enough to show it has a side. */
const START = { x: -6, y: -24 } as const;

/** How far a card leans up or down. */
const MAX_LEAN: number = 32;

/** The four sides of a card, between its two faces. */
const SIDES = ["left", "right", "top", "bottom"] as const;

const prefersStill = (): boolean =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

interface IPartProps {
  viewer: IStoreSiteViewer;
  /** Called the first time the visitor takes it. */
  onTaken: () => void;
}

/** What a drag needs to remember, and whether it turns alone meanwhile. */
interface IHold {
  startX: number;
  startY: number;
  isDown: boolean;
  /** When it was let go, to wait a little before turning alone again. */
  releasedAt: number;
}

const newHold = (): IHold => ({
  startX: 0,
  startY: 0,
  isDown: false,
  releasedAt: 0,
});

/**
 * A card with the image on its front (and another, or the same, on its
 * back): dragged, it turns all the way round and leans up and down.
 */
const TiltCard = ({ viewer, onTaken }: IPartProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef<IHold>(newHold());
  const angleRef = useRef<{ x: number; y: number }>({ ...START });
  const fromRef = useRef<{ x: number; y: number }>({ ...START });

  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Written straight to the element: a turn is many frames a second.
  const draw = (): void => {
    const card: HTMLDivElement | null = cardRef.current;

    if (!card) {
      return;
    }

    const { x, y } = angleRef.current;

    card.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
    // The light crosses the front once for each half turn.
    card.style.setProperty(
      "--shine",
      String((((y % 180) + 180) % 180) / 180),
    );
  };

  useEffect(() => {
    draw();

    if (!viewer.isAutoRotate || prefersStill()) {
      return;
    }

    let frame: number = 0;
    let last: number = performance.now();

    const tick = (now: number): void => {
      const hold: IHold = holdRef.current;

      if (!hold.isDown && now - hold.releasedAt > RESUME_MS) {
        // A turn every twelve seconds.
        angleRef.current.y += ((now - last) / 1000) * 30;
        draw();
      }

      last = now;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [viewer.isAutoRotate]);

  const down = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) {
      return;
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that cannot be held still turns it while it stays over it.
    }

    holdRef.current = {
      ...holdRef.current,
      startX: event.clientX,
      startY: event.clientY,
      isDown: true,
    };
    fromRef.current = { ...angleRef.current };

    setIsDragging(true);
    onTaken();
  };

  const move = (event: PointerEvent<HTMLDivElement>): void => {
    const hold: IHold = holdRef.current;

    if (!hold.isDown) {
      return;
    }

    angleRef.current = {
      y: fromRef.current.y + (event.clientX - hold.startX) * 0.5,
      x: Math.max(
        -MAX_LEAN,
        Math.min(
          MAX_LEAN,
          fromRef.current.x - (event.clientY - hold.startY) * 0.35,
        ),
      ),
    };

    draw();
  };

  const up = (): void => {
    holdRef.current = {
      ...holdRef.current,
      isDown: false,
      releasedAt: performance.now(),
    };

    setIsDragging(false);
  };

  const front: string = getImageUrl(viewer.imageUrl ?? "");
  const back: string = getImageUrl(viewer.backImageUrl ?? "") || front;

  return (
    <div
      className={styles.scene}
      data-dragging={isDragging ? "" : undefined}
      style={{ position: "absolute", inset: 0 }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <span className={styles.shadow} />
      <div ref={cardRef} className={styles.card}>
        {SIDES.map((side) => (
          <span key={side} className={styles.side} data-side={side} />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.back} src={back} alt="" draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.front} src={front} alt="" draggable={false} />
        <span className={styles.shine} />
      </div>
    </div>
  );
};

/**
 * Photos taken around a thing, one over the other: dragged sideways, the one
 * shown changes, a whole turn across the width of the stage.
 */
const SpinFrames = ({ viewer, onTaken }: IPartProps) => {
  const holdRef = useRef<IHold>(newHold());
  const fromRef = useRef<number>(0);

  const [index, setIndex] = useState<number>(0);

  const count: number = viewer.frames.length;

  useEffect(() => {
    if (!viewer.isAutoRotate || count < 2 || prefersStill()) {
      return;
    }

    // A whole turn in about four seconds, never faster than the eye follows.
    const every: number = Math.min(400, Math.max(60, 4000 / count));

    const timer = window.setInterval(() => {
      const hold: IHold = holdRef.current;

      if (!hold.isDown && performance.now() - hold.releasedAt > RESUME_MS) {
        setIndex((current: number) => (current + 1) % count);
      }
    }, every);

    return () => window.clearInterval(timer);
  }, [viewer.isAutoRotate, count]);

  const down = (event: PointerEvent<HTMLDivElement>): void => {
    if (event.button !== 0) {
      return;
    }

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // A pointer that cannot be held still turns it while it stays over it.
    }

    holdRef.current = {
      ...holdRef.current,
      startX: event.clientX,
      isDown: true,
    };
    fromRef.current = index;

    onTaken();
  };

  const move = (event: PointerEvent<HTMLDivElement>): void => {
    const hold: IHold = holdRef.current;

    if (!hold.isDown || count < 2) {
      return;
    }

    const width: number = event.currentTarget.getBoundingClientRect().width;
    const step: number = Math.max(6, width / count);
    const moved: number = Math.round((event.clientX - hold.startX) / step);

    // Dragging to the right turns it the way the photos were taken.
    setIndex((((fromRef.current - moved) % count) + count) % count);
  };

  const up = (): void => {
    holdRef.current = {
      ...holdRef.current,
      isDown: false,
      releasedAt: performance.now(),
    };
  };

  return (
    <div
      style={{ position: "absolute", inset: 0 }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      {/* All of them at once, so a turn never waits for a photo to arrive. */}
      {viewer.frames.map((frame: string, position: number) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={`${frame}-${position}`}
          className={styles.frame}
          data-shown={position === Math.min(index, count - 1) ? "" : undefined}
          src={getImageUrl(frame)}
          alt=""
          draggable={false}
        />
      ))}
    </div>
  );
};

/** A real 3D model, turned any way; its viewer is loaded only when shown. */
const ModelView = ({
  viewer,
  isStill,
}: {
  viewer: IStoreSiteViewer;
  isStill: boolean;
}) => {
  useEffect(() => {
    // The element defines itself once loaded and takes over what is drawn.
    void import("@google/model-viewer");
  }, []);

  return createElement("model-viewer", {
    class: styles.model,
    src: getImageUrl(viewer.modelUrl ?? ""),
    "camera-controls": isStill ? undefined : "",
    "auto-rotate": viewer.isAutoRotate ? "" : undefined,
    "touch-action": "pan-y",
    "shadow-intensity": "1",
    "interaction-prompt": "none",
  });
};

interface Props {
  viewer: IStoreSiteViewer;
  /** Fills the box it is in (a canvas element) instead of its own height. */
  isFill?: boolean;
  /** Drawn but not turned: in the editor's canvas, where it is dragged. */
  isStill?: boolean;
  className?: string;
}

/**
 * A 3D showcase: a card that tilts and flips, a spin through photos or a 3D
 * model, as the owner chose. Nothing is drawn while it has nothing to show.
 */
const SiteViewer = ({
  viewer,
  isFill = false,
  isStill = false,
  className,
}: Props) => {
  const t = useSiteT();

  const [isTaken, setIsTaken] = useState<boolean>(false);

  if (!hasViewerContent(viewer)) {
    return null;
  }

  const style: CSSProperties = {
    ...(isFill ? {} : { height: viewer.height }),
    ...(viewer.background ? { background: viewer.background } : {}),
  };

  const take = (): void => setIsTaken(true);

  return (
    <div
      className={`${styles.stage} ${className ?? ""}`}
      data-fill={isFill ? "" : undefined}
      data-still={isStill ? "" : undefined}
      data-mode={viewer.mode}
      style={style}
    >
      {viewer.mode === Mode.TILT && (
        <TiltCard
          // A new image starts from the front again.
          key={`${viewer.imageUrl}-${viewer.backImageUrl}`}
          viewer={viewer}
          onTaken={take}
        />
      )}
      {viewer.mode === Mode.SPIN && (
        <SpinFrames viewer={viewer} onTaken={take} />
      )}
      {viewer.mode === Mode.MODEL && (
        <ModelView viewer={viewer} isStill={isStill} />
      )}
      {viewer.mode !== Mode.MODEL && !isStill && (
        <span className={styles.hint} data-hidden={isTaken ? "" : undefined}>
          <SyncOutlined />
          {t("storeSite.blocks.viewerHint")}
        </span>
      )}
    </div>
  );
};

export default SiteViewer;
