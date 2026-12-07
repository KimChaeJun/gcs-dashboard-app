import type { Dispatch, MutableRefObject, RefObject } from "react";

import { monitorAudioLevel } from "@streaming/hooks/audio/whepAudioLevelMonitor";
import { monitorAudioState } from "@streaming/hooks/audio/whepPlaybackAudio";
import type { PlaybackAction, WhepPlaybackSession } from "@streaming/hooks/playback/whepPlaybackContracts";
import { requestVideoPlayback } from "@streaming/hooks/playback/whepPlaybackConnection";

export interface WhepPlaybackMediaRefs {
  videoRef: RefObject<HTMLVideoElement | null>;
  remoteStreamRef: MutableRefObject<MediaStream | null>;
}

export function createWhepTrackHandler(
  refs: WhepPlaybackMediaRefs,
  session: WhepPlaybackSession,
  dispatch: Dispatch<PlaybackAction>,
): RTCPeerConnection["ontrack"] {
  return (event) => {
    if (!refs.videoRef.current) return;

    const incoming = event.streams[0];
    const stream = refs.remoteStreamRef.current ?? incoming ?? new MediaStream();
    refs.remoteStreamRef.current = stream;
    if (incoming !== stream) stream.addTrack(event.track);
    replaceAudioMonitors(stream, session, dispatch);
    if (refs.videoRef.current.srcObject !== stream) refs.videoRef.current.srcObject = stream;
    requestVideoPlayback(refs.videoRef.current, dispatch);
  };
}

function replaceAudioMonitors(
  stream: MediaStream,
  session: WhepPlaybackSession,
  dispatch: Dispatch<PlaybackAction>,
): void {
  session.stopAudioMonitor?.();
  session.stopAudioLevelMonitor?.();
  session.stopAudioMonitor = monitorAudioState(stream, dispatch);
  session.stopAudioLevelMonitor = monitorAudioLevel(stream, dispatch);
}
