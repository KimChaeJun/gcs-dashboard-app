import type {
  DashboardLayoutItem,
  DashboardWidgetDefinition,
  DashboardWidgetId,
} from "@dashboard/layout/dashboardLayout";
import type { StreamDeviceOption } from "@dashboard/assets/streamDevices";
import type { DashboardStreamSlot } from "@dashboard/streaming/streamTypes";
import { StreamDeviceConnectDialog } from "./StreamDeviceConnectDialog";
import { WidgetAddDialog } from "./WidgetAddDialog";
import { WidgetPopout } from "./WidgetPopout";

export interface DashboardOverlaysProps {
  editingStream: DashboardStreamSlot | null;
  isWidgetDialogOpen: boolean;
  layout: DashboardLayoutItem[];
  onApplyWidgetDialog: () => void;
  onCancelStreamConnection: () => void;
  onCancelWidgetDialog: () => void;
  onClosePopout: () => void;
  onConnectDevice: (device: StreamDeviceOption) => void;
  onDisconnectStream: () => void;
  onResetLayout: () => void;
  onToggleWidget: (widgetId: DashboardWidgetId, visible: boolean) => void;
  popoutWidget: DashboardWidgetDefinition | null;
  streamDevices: StreamDeviceOption[];
}

export function DashboardOverlays({
  editingStream,
  isWidgetDialogOpen,
  layout,
  onApplyWidgetDialog,
  onCancelStreamConnection,
  onCancelWidgetDialog,
  onClosePopout,
  onConnectDevice,
  onDisconnectStream,
  onResetLayout,
  onToggleWidget,
  popoutWidget,
  streamDevices,
}: DashboardOverlaysProps) {
  return (
    <>
      {isWidgetDialogOpen ? (
        <WidgetAddDialog
          layout={layout}
          onApply={onApplyWidgetDialog}
          onCancel={onCancelWidgetDialog}
          onReset={onResetLayout}
          onToggleWidget={onToggleWidget}
        />
      ) : null}

      {popoutWidget ? <WidgetPopout onClose={onClosePopout} widget={popoutWidget} /> : null}

      {editingStream ? (
        <StreamDeviceConnectDialog
          devices={streamDevices}
          onCancel={onCancelStreamConnection}
          onConnect={onConnectDevice}
          onDisconnect={onDisconnectStream}
          stream={editingStream}
        />
      ) : null}
    </>
  );
}
