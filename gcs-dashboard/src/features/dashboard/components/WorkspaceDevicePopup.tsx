import { useEffect, useRef, type ReactNode } from "react";

export function WorkspaceDevicePopup({ children, open, onClose }: { children: ReactNode; open: boolean; onClose: () => void }) {
  const popup = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) popup.current?.focus({ preventScroll: true });
  }, [open]);
  function dismiss() {
    onClose();
    popup.current?.closest(".map-workspace")?.querySelector<HTMLButtonElement>(
      '.map-workspace__list .stream-card__select[aria-pressed="true"]',
    )?.focus({ preventScroll: true });
  }
  return <div className="map-workspace__details" role="dialog" aria-label="선택 기기 상세" hidden={!open}
    tabIndex={-1} ref={popup} onKeyDown={event => {
      if (event.key === "Escape" && !event.defaultPrevented) { event.stopPropagation(); dismiss(); }
    }}>
    <header className="map-workspace__detail-heading">
      <h2>선택 기기 상세</h2>
      <button type="button" className="widget-icon-button" aria-label="기기 상세 닫기" onClick={dismiss}>×</button>
    </header>
    {children}
  </div>;
}
