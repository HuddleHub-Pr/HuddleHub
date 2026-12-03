import type { Socket } from "socket.io-client";
import { SOCKET_EVENTS } from "@/lib/socket/socket-events";

export interface RtcOfferPayload {
  roomId: string;
  targetUserId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface RtcAnswerPayload {
  roomId: string;
  targetUserId: string;
  sdp: RTCSessionDescriptionInit;
}

export interface RtcIceCandidatePayload {
  roomId: string;
  targetUserId: string;
  candidate: RTCIceCandidateInit;
}

export function emitRtcOffer(socket: Socket, payload: RtcOfferPayload): void {
  socket.emit(SOCKET_EVENTS.RTC_OFFER, payload);
}

export function emitRtcAnswer(socket: Socket, payload: RtcAnswerPayload): void {
  socket.emit(SOCKET_EVENTS.RTC_ANSWER, payload);
}

export function emitRtcIceCandidate(
  socket: Socket,
  payload: RtcIceCandidatePayload,
): void {
  socket.emit(SOCKET_EVENTS.RTC_ICE_CANDIDATE, payload);
}
