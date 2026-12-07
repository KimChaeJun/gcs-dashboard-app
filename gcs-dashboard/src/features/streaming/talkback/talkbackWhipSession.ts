import { fetchAuthorizedTalkbackSession } from "@streaming/publisher/publisherApi";
import { waitForIceGatheringComplete } from "@streaming/publisher/publisherWebRtc";
import { SDP_OFFER_HEADERS } from "@streaming/protocol/streamingProtocolHeaders";
import type {
  TalkbackPeerConnectionFactory,
  TalkbackTargetState,
} from "./talkbackPublisherContracts";
import { applyTalkbackOpusPolicy } from "./talkbackAudioPolicy";

interface PublishTalkbackTargetOptions {
  audioTracks: MediaStreamTrack[];
  fetcher: typeof fetch;
  iceServers: RTCIceServer[];
  peerConnectionFactory?: TalkbackPeerConnectionFactory;
  signal?: AbortSignal;
  streamId: string;
}

export type TalkbackTargetPublishResult = TalkbackTargetState & {
  peerConnection: RTCPeerConnection | null;
};

export async function publishTalkbackTarget({
  audioTracks,
  fetcher,
  iceServers,
  peerConnectionFactory,
  signal,
  streamId,
}: PublishTalkbackTargetOptions): Promise<TalkbackTargetPublishResult> {
  let peerConnection: RTCPeerConnection | null = null;
  const close = () => peerConnection?.close();
  try {
    signal?.throwIfAborted();
    peerConnection = peerConnectionFactory?.() ?? new RTCPeerConnection({ iceServers });
    signal?.addEventListener("abort", close, { once: true });
    for (const track of audioTracks) {
      peerConnection.addTrack(track);
    }
    const createdOffer = await peerConnection.createOffer();
    const offer = createdOffer.sdp
      ? { ...createdOffer, sdp: applyTalkbackOpusPolicy(createdOffer.sdp) }
      : createdOffer;
    await peerConnection.setLocalDescription(offer);
    await waitForIceGatheringComplete(peerConnection);
    const sdp = peerConnection.localDescription?.sdp;
    if (!sdp) {
      throw new Error("talkback WebRTC offer SDP가 생성되지 않았습니다.");
    }
    signal?.throwIfAborted();
    const publishSession = await fetchAuthorizedTalkbackSession(streamId, fetcher, signal);
    const response = await fetcher(publishSession.whipUrl, {
      method: "POST",
      headers: SDP_OFFER_HEADERS,
      body: sdp,
      signal,
    });
    if (!response.ok) {
      throw new Error(`talkback WHIP failed with ${response.status}`);
    }
    await peerConnection.setRemoteDescription({ type: "answer", sdp: await response.text() });
    return { streamId, status: "active", errorMessage: null, peerConnection };
  } catch (error) {
    signal?.removeEventListener("abort", close);
    if (!signal?.aborted) close();
    return {
      streamId,
      status: "error",
      errorMessage: error instanceof Error ? error.message : "talkback 송신 실패",
      peerConnection: null,
    };
  }
}
