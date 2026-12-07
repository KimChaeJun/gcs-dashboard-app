import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { RealtimePlayer } from "@streaming/components/RealtimePlayer";
import type { RealtimePlayerProps } from "@streaming/types";
import { isReceivableStream } from "@dashboard/streaming/dashboardCctv";
import type { DashboardStreamSlot } from "@dashboard/streaming/streamTypes";
import { StreamPanelErrorBoundary } from "./StreamPanelErrorBoundary";

type PlayerProps = Pick<RealtimePlayerProps, "streamId" | "title" | "muted" | "onStatusChange">;
type Screen = PlayerProps & { element: HTMLDivElement };
type RegisterScreen = (slotId: string, screen: Screen) => () => void;
const PlaybackScreens = createContext<RegisterScreen | null>(null);
const BACKGROUND_GRACE_MS = 15_000;

export function DashboardPlaybackProvider({ children, streams, selectedId }: {
  children: ReactNode; streams: DashboardStreamSlot[]; selectedId: string;
}) {
  const [screens, setScreens] = useState<ReadonlyMap<string, Screen>>(() => new Map());
  const register = useCallback<RegisterScreen>((slotId, screen) => {
    setScreens(current => new Map(current).set(slotId, screen));
    return () => setScreens(current => {
      if (current.get(slotId) !== screen) return current;
      const next = new Map(current);
      next.delete(slotId);
      return next;
    });
  }, []);
  return <PlaybackScreens.Provider value={register}>
    {children}
    {streams.filter(isReceivableStream).map(stream =>
      <RetainedPlayer key={JSON.stringify([stream.id, stream.streamPath])} streamId={stream.streamPath}
        title={stream.title} screen={screens.get(stream.id)} selected={stream.id === selectedId} />)}
  </PlaybackScreens.Provider>;
}

// A stable portal container keeps the video element and its negotiated connection together across views.
function RetainedPlayer({ screen, selected, streamId, title }: {
  screen?: Screen; selected: boolean; streamId: string; title: string;
}) {
  const [container] = useState(() => document.createElement("div"));
  const [warm, setWarm] = useState(false);
  const target = screen?.streamId === streamId ? screen.element : undefined;
  useLayoutEffect(() => {
    if (!target) return;
    container.className = "dashboard-playback-host";
    target.appendChild(container);
    const video = container.querySelector("video");
    if (video?.paused && video.readyState >= 2) void video.play().catch(() => undefined);
    return () => { container.remove(); };
  }, [container, target]);
  useEffect(() => {
    if (target) { setWarm(true); return; }
    if (!warm || selected) return;
    const timer = window.setTimeout(() => setWarm(false), BACKGROUND_GRACE_MS);
    return () => window.clearTimeout(timer);
  }, [selected, target, warm]);
  if (!target && !warm) return null;
  return createPortal(<StreamPanelErrorBoundary fallbackLabel={title}>
    <RealtimePlayer controls={false} muted={target ? screen?.muted : true}
      onStatusChange={target ? screen?.onStatusChange : undefined} streamId={streamId} title={screen?.title ?? title} />
  </StreamPanelErrorBoundary>, container);
}

export function DashboardPlaybackScreen({ slotId, streamId, title, muted, onStatusChange }: PlayerProps & { slotId: string }) {
  const register = useContext(PlaybackScreens);
  const element = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!register || !element.current) return;
    return register(slotId, { element: element.current, streamId, title, muted, onStatusChange });
  }, [muted, onStatusChange, register, slotId, streamId, title]);
  if (!register) return <RealtimePlayer controls={false} {...{ streamId, title, muted, onStatusChange }} />;
  return <div className="dashboard-playback-screen" ref={element} />;
}
