"use client";

import {
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { LeftOutlined, RightOutlined } from "@ant-design/icons";

import { IStoreSiteBlockItem } from "../../../../shared/business/store-sites/store-site-blocks";
import { getImageUrl } from "../../../../shared/utils/images/images-url";
import useSiteT from "../useSiteT";
import styles from "./PieceSlider.module.css";
import SiteButton from "./SiteButton";
import { IBlockProps } from "./blockTypes";

// How far the pointer moves before a press counts as a drag, not a click.
const DRAG_THRESHOLD_PX: number = 6;

// A drag this long goes to the next slide even when let go before halfway.
const SWIPE_DISTANCE_PX: number = 60;

interface IDrag {
  startX: number;
  startScroll: number;
  startIndex: number;
  hasMoved: boolean;
}

const isReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where the track scrolls to for a slide to sit in its middle. */
const scrollLeftOf = (track: HTMLElement, slide: HTMLElement): number =>
  slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;

/** The slide nearest the middle of the track. */
const nearestIndexOf = (track: HTMLElement): number => {
  const slides = Array.from(track.children) as HTMLElement[];

  let nearest: number = 0;
  let distance: number = Infinity;

  slides.forEach((slide: HTMLElement, index: number) => {
    const away: number = Math.abs(
      scrollLeftOf(track, slide) - track.scrollLeft,
    );

    if (away < distance) {
      nearest = index;
      distance = away;
    }
  });

  return nearest;
};

/**
 * Slides with a picture, words and a button, one in the middle at a time:
 * dragged sideways, swiped, or stepped with the arrows, the dots and the
 * keyboard.
 */
const PieceSlider = ({ block, context }: IBlockProps) => {
  const t = useSiteT();
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<IDrag | null>(null);
  // A drag just ended: the click that follows it is not a click.
  const hasDraggedRef = useRef<boolean>(false);

  const [active, setActive] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const slides: IStoreSiteBlockItem[] = block.items;
  const last: number = slides.length - 1;

  const goTo = useCallback(
    (index: number): void => {
      const track: HTMLDivElement | null = trackRef.current;
      const slide = track?.children[Math.min(last, Math.max(0, index))] as
        HTMLElement | undefined;

      if (!track || !slide) {
        return;
      }

      track.scrollTo({
        left: scrollLeftOf(track, slide),
        behavior: isReducedMotion() ? "auto" : "smooth",
      });
    },
    [last],
  );

  // The slide in the middle follows the scroll, however it was moved.
  useEffect(() => {
    const track: HTMLDivElement | null = trackRef.current;

    if (!track) {
      return;
    }

    let frame: number = 0;

    const onScroll = (): void => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(nearestIndexOf(track)));
    };

    track.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      track.removeEventListener("scroll", onScroll);
    };
  }, []);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    // A finger scrolls the track by itself; only a mouse needs the drag.
    if (event.pointerType !== "mouse" || event.button !== 0) {
      return;
    }

    dragRef.current = {
      startX: event.clientX,
      startScroll: event.currentTarget.scrollLeft,
      startIndex: active,
      hasMoved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    const drag: IDrag | null = dragRef.current;

    if (!drag) {
      return;
    }

    const moved: number = event.clientX - drag.startX;

    if (!drag.hasMoved && Math.abs(moved) < DRAG_THRESHOLD_PX) {
      return;
    }

    if (!drag.hasMoved) {
      drag.hasMoved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }

    event.currentTarget.scrollLeft = drag.startScroll - moved;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>): void => {
    const drag: IDrag | null = dragRef.current;

    dragRef.current = null;

    if (!drag?.hasMoved) {
      return;
    }

    const moved: number = event.clientX - drag.startX;
    const nearest: number = nearestIndexOf(event.currentTarget);

    hasDraggedRef.current = true;
    setIsDragging(false);

    // A short, decided drag still goes one slide the way it was pulled.
    goTo(
      nearest === drag.startIndex && Math.abs(moved) > SWIPE_DISTANCE_PX
        ? drag.startIndex + (moved < 0 ? 1 : -1)
        : nearest,
    );
  };

  // What was under the pointer when a drag ended is not pressed.
  const onClickCapture = (event: MouseEvent<HTMLDivElement>): void => {
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(active + (event.key === "ArrowRight" ? 1 : -1));
    }
  };

  return (
    <div
      className={styles.slider}
      role="group"
      aria-roledescription="carousel"
      aria-label={block.title ?? undefined}
    >
      <div
        ref={trackRef}
        className={styles.track}
        data-dragging={isDragging || undefined}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
      >
        {slides.map((slide: IStoreSiteBlockItem, index: number) => (
          <article
            key={slide.key}
            className={styles.slide}
            data-active={index === active || undefined}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} / ${slides.length}`}
          >
            {slide.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.image}
                src={getImageUrl(slide.imageUrl)}
                alt={slide.title?.trim() ? "" : (slide.text ?? "")}
                loading="lazy"
                draggable={false}
              />
            )}
            {(slide.title || slide.text || slide.button) && (
              <div className={styles.body}>
                {slide.title && <h3 className={styles.title}>{slide.title}</h3>}
                {slide.text && <p className={styles.text}>{slide.text}</p>}
                {slide.button && (
                  <SiteButton button={slide.button} context={context} />
                )}
              </div>
            )}
          </article>
        ))}
      </div>

      {slides.length > 1 && (
        <div className={styles.controls}>
          <div className={styles.dots}>
            {slides.map((slide: IStoreSiteBlockItem, index: number) => (
              <button
                key={slide.key}
                type="button"
                className={styles.dot}
                aria-label={`${index + 1} / ${slides.length}`}
                aria-current={index === active}
                onClick={() => goTo(index)}
              />
            ))}
          </div>

          <div className={styles.arrows}>
            <button
              type="button"
              className={styles.arrow}
              aria-label={t("storeSite.blocks.previous")}
              disabled={active === 0}
              onClick={() => goTo(active - 1)}
            >
              <LeftOutlined />
            </button>
            <button
              type="button"
              className={styles.arrow}
              aria-label={t("storeSite.blocks.next")}
              disabled={active === last}
              onClick={() => goTo(active + 1)}
            >
              <RightOutlined />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PieceSlider;
