import { useEffect, useRef, type ComponentPropsWithoutRef, type UIEvent } from "react";

export function WorkspaceScrollArea(props: ComponentPropsWithoutRef<"div">) {
  const idleTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(idleTimer.current), []);
  function showThumb(event: UIEvent<HTMLDivElement>) {
    const area = event.currentTarget;
    area.dataset.scrolling = "true";
    window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => { delete area.dataset.scrolling; }, 650);
  }
  return <div {...props} className={`workspace-scroll-area ${props.className ?? ""}`} onScroll={showThumb} />;
}
