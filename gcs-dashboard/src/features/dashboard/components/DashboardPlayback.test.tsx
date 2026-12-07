import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { DashboardPlaybackProvider, DashboardPlaybackScreen } from "./DashboardPlayback";
import type { DashboardStreamSlot } from "@dashboard/streaming/streamTypes";

vi.mock("@streaming/components/RealtimePlayer", () => ({
  RealtimePlayer: ({ title, muted }: { title: string; muted: boolean }) => <video data-testid="feed" title={title} muted={muted} />,
}));
const stream: DashboardStreamSlot = { id: "one", streamPath: "camera", title: "카메라", mode: "EO", status: "online", detail: "" };
function view(tab: "dashboard" | "cctv" | "status", selected = "one", status = stream.status) {
  return <DashboardPlaybackProvider streams={[{ ...stream, status }]} selectedId={selected}>
    {tab !== "status" && status === "online" && <div key={tab}>
      <DashboardPlaybackScreen slotId="one" streamId="camera" title={tab} muted={tab === "cctv"} />
    </div>}
  </DashboardPlaybackProvider>;
}
afterEach(() => vi.useRealTimers());

test("hands the playing element between tabs and releases it when the source goes offline", () => {
  const { rerender } = render(view("dashboard"));
  const video = screen.getByTestId("feed") as HTMLVideoElement;
  rerender(view("cctv"));
  expect(screen.getByTitle("cctv")).toBe(video);
  expect(video.muted).toBe(true);
  rerender(view("status"));
  expect(video).not.toBeInTheDocument();
  rerender(view("dashboard"));
  expect(screen.getByTitle("dashboard")).toBe(video);
  expect(video.muted).toBe(false);
  rerender(view("status"));
  expect(video.muted).toBe(true);
  rerender(view("dashboard", "one", "offline"));
  rerender(view("dashboard"));
  expect(screen.getByTestId("feed")).not.toBe(video);
});

test("releases an unselected channel after a short background interval", () => {
  vi.useFakeTimers();
  const { rerender } = render(view("cctv", "other"));
  const video = screen.getByTestId("feed");
  rerender(view("status", "other"));
  act(() => vi.advanceTimersByTime(20_000));
  rerender(view("cctv", "other"));
  expect(screen.getByTestId("feed")).not.toBe(video);
});
