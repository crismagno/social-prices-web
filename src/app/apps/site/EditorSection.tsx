"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { DownOutlined } from "@ant-design/icons";

import styles from "./EditorSection.module.css";

/** One order given to every section at once: all open, or all closed. */
export interface IEditorSectionsBulk {
  isOpen: boolean;
  /** Grows with each order, so the same one can be given twice. */
  tick: number;
}

interface IEditorSectionsContext {
  /** What the sections belong to (the open tab): part of what they remember. */
  scope: string;
  bulk: IEditorSectionsBulk | null;
  /** Tells the panel a section is there, and whether it is open. */
  report: (id: string, isOpen: boolean | null) => void;
}

export const EditorSectionsContext = createContext<IEditorSectionsContext>({
  scope: "",
  bulk: null,
  report: () => {},
});

const STORAGE_KEY: string = "site-editor-sections";

/** What the owner left open or closed, kept from one visit to the next. */
const readStored = (): Record<string, boolean> => {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}") ?? {};
  } catch {
    return {};
  }
};

const store = (id: string, isOpen: boolean): void => {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readStored(), [id]: isOpen }),
    );
  } catch {
    // Private mode or a full storage: the choice lasts this visit only.
  }
};

interface Props {
  /** Its name among the sections of the tab: what is remembered by. */
  id: string;
  title: ReactNode;
  icon?: ReactNode;
  /** A line under the title, read only while the section is open. */
  hint?: ReactNode;
  /** Beside the title, always in reach: a switch, a count, a button. */
  extra?: ReactNode;
  /** How it starts, until the owner chooses otherwise. */
  defaultOpen?: boolean;
  /** False for the only section of a tab: nothing to gain from closing it. */
  isCollapsible?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * A group of fields of the editor, under a title of its own: it closes to its
 * title to give room to the others, and stays as it was left.
 */
const EditorSection = ({
  id,
  title,
  icon,
  hint,
  extra,
  defaultOpen = true,
  isCollapsible = true,
  className = "",
  children,
}: Props) => {
  const { scope, bulk, report } = useContext(EditorSectionsContext);

  const storageId: string = `${scope}.${id}`;

  const [isOpen, setIsOpen] = useState<boolean>(
    () => !isCollapsible || (readStored()[storageId] ?? defaultOpen),
  );

  const toggle = (next: boolean): void => {
    setIsOpen(next);
    store(storageId, next);
  };

  // An order to all: followed once, when it is given.
  const lastTick = useRef<number | null>(bulk?.tick ?? null);

  useEffect(() => {
    if (!bulk || !isCollapsible || bulk.tick === lastTick.current) {
      return;
    }

    lastTick.current = bulk.tick;
    setIsOpen(bulk.isOpen);
    store(storageId, bulk.isOpen);
  }, [bulk, isCollapsible, storageId]);

  useEffect(() => {
    if (!isCollapsible) {
      return;
    }

    report(storageId, isOpen);

    return () => report(storageId, null);
  }, [report, storageId, isOpen, isCollapsible]);

  const bodyId: string = `editor-section-${storageId}`;

  const heading: ReactNode = (
    <>
      {icon && <span className={styles.icon}>{icon}</span>}
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">
        {title}
      </span>
    </>
  );

  return (
    <section className={`${styles.section} ${className}`} data-open={isOpen}>
      <div className={styles.header}>
        {isCollapsible ? (
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={isOpen}
            aria-controls={bodyId}
            onClick={() => toggle(!isOpen)}
          >
            <DownOutlined className={styles.chevron} />
            {heading}
          </button>
        ) : (
          <div className={styles.toggle}>{heading}</div>
        )}
        {extra && <div className={styles.extra}>{extra}</div>}
      </div>
      {/* Closed, it is only out of sight: what was typed stays as it was. */}
      <div id={bodyId} className={styles.body} hidden={!isOpen}>
        {hint && <p className={styles.hint}>{hint}</p>}
        {children}
      </div>
    </section>
  );
};

export default EditorSection;
