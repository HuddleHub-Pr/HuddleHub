import { io, type Socket } from "socket.io-client";
import { env } from "@/config/env";

let socket: Socket | null = null;

export interface SocketHandshakeAuth {
  userId?: string;
}

export function getSocket(auth?: SocketHandshakeAuth): Socket {
  if (!socket) {
    socket = io(env.socketUrl, {
      autoConnect: false,
      withCredentials: true,
      auth: auth ?? {},
    });
  } else if (auth) {
    socket.auth = auth;
  }

  return socket;
}
