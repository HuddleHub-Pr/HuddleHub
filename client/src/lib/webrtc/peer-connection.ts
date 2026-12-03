const DEFAULT_ICE_SERVERS: RTCIceServer[] = [
  { urls: "stun:stun.l.google.com:19302" },
];

/**
 * Creates a configured RTCPeerConnection for WebRTC media/data channels.
 */
export function createPeerConnection(
  iceServers: RTCIceServer[] = DEFAULT_ICE_SERVERS,
): RTCPeerConnection {
  return new RTCPeerConnection({ iceServers });
}
