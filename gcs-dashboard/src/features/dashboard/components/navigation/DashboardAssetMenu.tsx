import type { AssetTreeNode } from "@dashboard/assets/assetTree";
import { AssetTreePanel } from "@dashboard/components/AssetTreePanel";
import { ToolbarPopup } from "./ToolbarPopup";

export interface DashboardAssetMenuProps {
  root: AssetTreeNode;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSelectStream: (streamId: string) => void;
  onSetDeviceAlias: (deviceId: string, alias: string) => void;
  panelClassName: string;
}

export function DashboardAssetMenu({ root, open, onOpen, onClose, onSelectStream, onSetDeviceAlias, panelClassName }: DashboardAssetMenuProps) {
  return <ToolbarPopup label="자산" icon="☰" open={open} onToggle={open ? onClose : onOpen} onClose={onClose}>
    <aside className={panelClassName} data-widget-id="asset-tree" aria-labelledby="asset-tree-title">
      <AssetTreePanel root={root} onSelectStream={onSelectStream} onSetDeviceAlias={onSetDeviceAlias}
        controls={<button className="widget-icon-button" type="button" title="자산트리 닫기" onClick={onClose}>닫기</button>} />
    </aside>
  </ToolbarPopup>;
}
