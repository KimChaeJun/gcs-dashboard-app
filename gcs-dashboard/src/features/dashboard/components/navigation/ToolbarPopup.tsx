import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";

interface ToolbarPopupProps {
  label: string;
  icon: string;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  iconOnly?: boolean;
  children: ReactNode;
}

export function ToolbarPopup({ label, icon, open, onToggle, onClose, iconOnly, children }: ToolbarPopupProps) {
  const popupId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!open || !button.current || !content.current) return;
    const anchor = button.current;
    const panel = content.current;
    const position = () => {
      const { right, bottom } = anchor.getBoundingClientRect();
      const gutter = 8;
      const top = bottom + 6;
      panel.style.top = `${top}px`;
      panel.style.left = `${Math.max(gutter, Math.min(right, document.documentElement.clientWidth - gutter) - panel.offsetWidth)}px`;
      panel.style.maxHeight = `max(0px, min(72dvh, calc(100dvh - ${top + gutter}px)))`;
    };
    position();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(position);
    observer?.observe(anchor.closest("header") ?? anchor);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", position, true);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", position, true);
    };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    content.current?.focus({ preventScroll: true });
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) onClose();
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      onClose();
      button.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [onClose, open]);
  return <div className="toolbar-popup" ref={root}>
    <button type="button" className={`ops-command-button ${iconOnly ? "summary-menu-button" : "asset-menu-button"}`} ref={button}
      aria-expanded={open} aria-controls={popupId} aria-label={label} title={label} onClick={onToggle}>
      <span aria-hidden="true">{icon}</span>{!iconOnly && label}
    </button>
    <div id={popupId} className="toolbar-popup__content" hidden={!open} ref={content}
      role="dialog" aria-label={label} tabIndex={-1}>{open && children}</div>
  </div>;
}
