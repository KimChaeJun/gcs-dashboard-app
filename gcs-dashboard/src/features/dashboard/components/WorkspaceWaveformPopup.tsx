import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function WorkspaceWaveformPopup({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  return <div className="workspace-waveform" ref={root} onKeyDown={event => {
    if (open && event.key === "Escape") { event.stopPropagation(); close(); }
  }}>
    <button type="button" className="workspace-waveform__toggle ops-command-button" aria-label="음성 파형 분석"
      title="음성 파형 분석" aria-haspopup="dialog" aria-expanded={open} aria-controls={id}
      ref={trigger} onClick={() => setOpen(!open)}>
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round"><path d="M2 11v2m4-6v10m4-14v18m4-15v12m4-10v8m4-5v2" /></svg>
    </button>
    <div className="workspace-waveform__popup" role="dialog" aria-label="음성 파형 분석" tabIndex={-1}
      hidden={!open} id={id} ref={panel}>{children}</div>
  </div>;
}
