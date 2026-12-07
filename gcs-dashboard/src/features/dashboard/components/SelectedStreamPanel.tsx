import { useCallback, useEffect, useState, type ReactNode } from "react";
import { RENDER_DIAGNOSTIC_LABELS, useRenderDiagnostics } from "@/features/renderDiagnostics";
import { DashboardPlaybackScreen } from "./DashboardPlayback";
import { StreamTelemetryOverlay } from "@streaming/components/StreamTelemetryOverlay";
import type { RealtimePlayerSnapshot } from "@streaming/types";
import type { DashboardStreamSlot } from "@dashboard/streaming/streamTypes";
import { isReceivableStream } from "@dashboard/streaming/dashboardCctv";
import { useStreamCameraControl } from "@dashboard/hooks/useStreamCameraControl";
import {
  getDashboardStreamStatusClass,
  getDashboardStreamStatusText,
  getStreamSecondaryLabel,
  getSelectedDeviceName,
  SELECTED_STREAM_WIDGET,
} from "@dashboard/streaming/streamTypes";

interface SelectedStreamPanelProps {
  silent?: boolean;
  stream: DashboardStreamSlot;
  controls?: ReactNode;
  hasAudioActivity?: boolean;
  isPinned?: boolean;
  onPlaybackStatusChange?: (streamId: string, snapshot: RealtimePlayerSnapshot) => void;
  onToggleAiMode?: (streamId: string) => void;
}

export function SelectedStreamPanel({
  silent = false,
  stream,
  controls,
  hasAudioActivity = false,
  isPinned = false,
  onPlaybackStatusChange,
  onToggleAiMode,
}: SelectedStreamPanelProps) {
  useRenderDiagnostics(RENDER_DIAGNOSTIC_LABELS.selectedStreamPanel);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const cameraControl = useStreamCameraControl(stream.streamPath);
  const reportPlayback = useCallback((snapshot: RealtimePlayerSnapshot) =>
    onPlaybackStatusChange?.(stream.id, snapshot), [onPlaybackStatusChange, stream.id]);
  useEffect(() => setAudioEnabled(false), [stream.id]);
  return (
    <section
      aria-labelledby="selected-stream-title"
      className={`ops-panel selected-stream ${isPinned ? "is-pinned" : ""} ${hasAudioActivity ? "has-audio" : ""}`}
      data-widget-id={SELECTED_STREAM_WIDGET.id}
      style={{ minHeight: SELECTED_STREAM_WIDGET.minHeight }}
    >
      <SelectedStreamHeader audioEnabled={audioEnabled} hasAudioActivity={hasAudioActivity} controls={controls} onAudioToggle={() => setAudioEnabled((current) => !current)}
        onToggleAiMode={onToggleAiMode} stream={stream} />
      <div className={`selected-stream__viewport mode-${stream.mode.toLowerCase()}`}>
        {isReceivableStream(stream) ? (
          <DashboardPlaybackScreen
            slotId={stream.id}
            muted={silent || !audioEnabled}
            onStatusChange={reportPlayback}
            streamId={stream.streamPath}
            title={stream.title}
          />
        ) : (
          <div className="selected-stream__empty">
            <strong>영상 없음</strong>
          </div>
        )}
        {isReceivableStream(stream) ? <StreamTelemetryOverlay geometry={stream.geometry} /> : null}
        {isReceivableStream(stream) ? <CameraDirectionOverlay cameraControl={cameraControl} /> : null}
        <div className="selected-stream__meta">
          <strong title={getSelectedDeviceName(stream)}>{getSelectedDeviceName(stream)}</strong>
        </div>
        {cameraControl.message ? <span className="selected-stream__camera-message" role="status">{cameraControl.message}</span> : null}
      </div>
    </section>
  );
}

function SelectedStreamHeader({
  audioEnabled,
  hasAudioActivity,
  controls,
  onAudioToggle,
  onToggleAiMode,
  stream,
}: Pick<SelectedStreamPanelProps, "controls" | "hasAudioActivity" | "onToggleAiMode" | "stream"> & {
  audioEnabled: boolean;
  onAudioToggle: () => void;
}) {
  const secondaryLabel = getStreamSecondaryLabel(stream);
  return (
    <div className="ops-panel__header">
      <span className="selected-stream__heading">
        <h2 id="selected-stream-title">선택 스트림</h2>
        <span>{stream.title}{secondaryLabel ? ` · ${secondaryLabel}` : ""}</span>
      </span>
      <span className="ops-panel__header-actions">
        {hasAudioActivity && <span className="ops-badge is-online">음성 수신 중</span>}
        {stream.aiModeEnabled && <span className="ops-badge">AI 필터 준비됨</span>}
        <span className={`ops-badge ${getDashboardStreamStatusClass(stream.status)}`}>
          {getDashboardStreamStatusText(stream.status)}
        </span>
        <button
          aria-pressed={Boolean(stream.aiModeEnabled)}
          className={`ops-command-button stream-ai-toggle ${stream.aiModeEnabled ? "is-active" : ""}`}
          onClick={() => onToggleAiMode?.(stream.id)}
          type="button"
        >AI 모드</button>
        <button
          aria-pressed={audioEnabled}
          className={`ops-command-button ${audioEnabled ? "is-active" : ""}`}
          disabled={!isReceivableStream(stream)}
          onClick={onAudioToggle}
          type="button"
        >{audioEnabled ? "음성 끄기" : "음성 켜기"}</button>
        {controls}
      </span>
    </div>
  );
}

function CameraDirectionOverlay({ cameraControl }: {
  cameraControl: ReturnType<typeof useStreamCameraControl>;
}) {
  return <span className="selected-stream__camera-controls" role="group" aria-label="모바일 카메라 방향">
    <small>카메라</small>
    <button disabled={cameraControl.pendingMode !== null}
      onClick={() => void cameraControl.requestFacingMode("front")} type="button">전면</button>
    <button disabled={cameraControl.pendingMode !== null}
      onClick={() => void cameraControl.requestFacingMode("rear")} type="button">후면</button>
  </span>;
}
