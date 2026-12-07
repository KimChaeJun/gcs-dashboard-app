import { useId, useState, type ReactNode } from "react";
import { PanelDisclosure } from "./PanelDisclosure";
import { WorkspaceScrollArea } from "./WorkspaceScrollArea";

export function WorkspaceDeviceList({ count, children }: { count: number; children: ReactNode }) {
  const [expanded, setExpanded] = useState(true);
  const listId = useId();
  return <>
    <header className="map-workspace__heading">
      <div className="panel-heading-label">
        <PanelDisclosure controls={listId} expanded={expanded} label="기기 목록" onToggle={() => setExpanded(!expanded)} />
        <h2>기기 목록</h2>
      </div>
      <span>{count}채널</span>
    </header>
    <WorkspaceScrollArea className="map-workspace__list" id={listId} hidden={!expanded}>
      {children}
      {count === 0 && <p className="map-workspace__empty">연결된 기기가 없습니다.</p>}
    </WorkspaceScrollArea>
  </>;
}
