export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  JOIN_ROOM: "room:join",
  LEAVE_ROOM: "room:leave",
  RTC_OFFER: "webrtc:offer",
  RTC_ANSWER: "webrtc:answer",
  RTC_ICE_CANDIDATE: "webrtc:ice-candidate",
} as const;
