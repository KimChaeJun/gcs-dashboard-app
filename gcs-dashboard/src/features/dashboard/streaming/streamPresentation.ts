import type { StreamSlot } from "@streaming/layout/streamModel";
import { getStreamDisplayName } from "@streaming/presentation/streamPresentation";

export function getSelectedDeviceName(stream: StreamSlot): string {
  return stream.connectedDeviceId || stream.streamPath ? getStreamDisplayName(stream) : stream.title;
}

export {
  getStreamDisplayName as getDashboardStreamDisplayName,
  getStreamSecondaryLabel,
  getStreamStatusClass as getDashboardStreamStatusClass,
  getStreamStatusText as getDashboardStreamStatusText,
} from "@streaming/presentation/streamPresentation";
