import { useCallback, useState, type ReactNode } from "react";
import { ToolbarPopup } from "./ToolbarPopup";
import { DashboardAssetMenu, type DashboardAssetMenuProps } from "./DashboardAssetMenu";
import { TalkbackControlPanel } from "@dashboard/components/TalkbackControlPanel";
import type { AuthenticatedUser } from "@auth/types";
import type { DashboardStreamSlot } from "@dashboard/streaming/streamTypes";
import type { DashboardDensityMode, DashboardPriorityMode, DashboardView } from "@dashboard/preferences/userPreferences";
import type { TalkbackPublisherSnapshot } from "@streaming/talkback/talkbackPublisherContracts";
import { DashboardLayoutModeSelect } from "./DashboardLayoutModeSelect";
import { usesMapWorkspace } from "@dashboard/preferences/dashboardLayoutPreferences";

export interface DashboardHeaderProps {
  activeView: DashboardView;
  currentUser: AuthenticatedUser | null;
  dashboardDensityMode: DashboardDensityMode;
  dashboardPriorityMode: DashboardPriorityMode;
  assetMenu: DashboardAssetMenuProps | null;
  summary?: ReactNode;
  onChangeView: (view: DashboardView) => void;
  onLogout: () => void;
  onSetDashboardDensityMode: (mode: DashboardDensityMode) => void;
  onSetDashboardPriorityMode: (mode: DashboardPriorityMode) => void;
  streams: DashboardStreamSlot[];
  selectedStreamId: string;
  talkbackTargetStreamIds: string[];
  talkback: TalkbackPublisherSnapshot;
}

const DASHBOARD_TABS: readonly { id: DashboardView; label: string }[] = [
  { id: "dashboard", label: "대시보드" },
  { id: "cctv", label: "CCTV" },
  { id: "events", label: "이벤트로그" },
  { id: "status", label: "서버상태" },
  { id: "settings", label: "운영설정" },
] as const;

export function DashboardHeader({
  activeView,
  currentUser,
  dashboardDensityMode,
  dashboardPriorityMode,
  assetMenu,
  summary,
  onChangeView,
  onLogout,
  onSetDashboardDensityMode,
  onSetDashboardPriorityMode,
  streams, selectedStreamId,
  talkbackTargetStreamIds,
  talkback,
}: DashboardHeaderProps) {
  const hasMediaAccess = currentUser?.role !== "admin";
  const showVoiceInWorkspace = activeView === "dashboard" && usesMapWorkspace(dashboardDensityMode, dashboardPriorityMode);
  const onlineCount = streams.filter((stream) => stream.status === "online").length;
  return (
    <header className="ops-dashboard__tabs" aria-label="주요 탭">
      <div className="ops-brand">
        <span aria-hidden="true" className="ops-brand__mark" />
        <strong>GCS SAKER</strong>
      </div>
      <DashboardTabs activeView={activeView} currentUser={currentUser} onChangeView={onChangeView} />
      <div className="ops-dashboard__actions">
        {hasMediaAccess && <FleetStatus key={activeView} onlineCount={onlineCount} summary={summary} />}
        {hasMediaAccess && activeView === "dashboard" ? <DashboardLayoutModeSelect densityMode={dashboardDensityMode}
          onDensityChange={onSetDashboardDensityMode} onPriorityChange={onSetDashboardPriorityMode}
          priorityMode={dashboardPriorityMode} /> : null}
        {hasMediaAccess && assetMenu && <DashboardAssetMenu {...assetMenu} />}
        {hasMediaAccess && !showVoiceInWorkspace ? <TalkbackControlPanel selectedStreamId={selectedStreamId} selectedStreamIds={talkbackTargetStreamIds} streams={streams} talkback={talkback} /> : null}
        {hasMediaAccess ? <div className="ops-dashboard__action-group">
          <a
            className="ops-command-button is-primary"
            href="/stream"
            rel="noopener noreferrer"
            target="_blank"
          >
            스트림 화면
          </a>
        </div> : null}
        <details className="ops-user-menu">
          <summary>{currentUser ? currentUser.username : "미리보기"}</summary>
          <button onClick={onLogout} type="button">로그아웃</button>
        </details>
      </div>
    </header>
  );
}

function FleetStatus({ onlineCount, summary }: { onlineCount: number; summary?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return <div className="ops-fleet-status">
    <span className={`ops-fleet-count${onlineCount ? " has-online" : ""}`}>온라인 {onlineCount}채널</span>
    {summary && <ToolbarPopup label="운용 요약" icon="ⓘ" iconOnly open={open} onToggle={() => setOpen(!open)} onClose={close}>
      {summary}
    </ToolbarPopup>}
  </div>;
}

function DashboardTabs({ activeView, currentUser, onChangeView }:
  Pick<DashboardHeaderProps, "activeView" | "currentUser" | "onChangeView">) {
  const visibleTabs = currentUser?.role === "admin"
    ? DASHBOARD_TABS.filter((tab) => tab.id !== "dashboard" && tab.id !== "cctv")
    : DASHBOARD_TABS.filter((tab) => tab.id !== "events");
  return (
    <nav className="ops-dashboard__tab-list">
      {visibleTabs.map((tab) => (
        <button
          aria-current={activeView === tab.id ? "page" : undefined}
          data-view={tab.id}
          className={`ops-tab ${activeView === tab.id ? "is-active" : ""}`}
          key={tab.id}
          onClick={() => onChangeView(tab.id)}
          type="button"
        >{tab.label}</button>
      ))}
    </nav>
  );
}
