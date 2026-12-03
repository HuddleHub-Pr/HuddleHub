"use client";

import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { getSocket } from "@/lib/socket/socket-client";
import { SOCKET_EVENTS } from "@/lib/socket/socket-events";

interface UseSocketOptions {
  userId?: string;
  enabled?: boolean;
  disconnectOnUnmount?: boolean;
}

interface UseSocketReturn {
  socket: Socket;
  isConnected: boolean;
}

export function useSocket(options: UseSocketOptions = {}): UseSocketReturn {
  const { userId, enabled = true, disconnectOnUnmount = true } = options;
  const [socket] = useState<Socket>(() =>
    getSocket(userId ? { userId } : undefined),
  );
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const client = getSocket(userId ? { userId } : {});

    if (!enabled) {
      if (client.connected) {
        client.disconnect();
      }
      return;
    }

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    client.on(SOCKET_EVENTS.CONNECT, handleConnect);
    client.on(SOCKET_EVENTS.DISCONNECT, handleDisconnect);

    if (client.connected) {
      client.disconnect();
    }
    client.connect();

    return () => {
      client.off(SOCKET_EVENTS.CONNECT, handleConnect);
      client.off(SOCKET_EVENTS.DISCONNECT, handleDisconnect);
      if (disconnectOnUnmount && client.connected) {
        client.disconnect();
      }
    };
  }, [userId, enabled, disconnectOnUnmount]);

  return { socket, isConnected };
}
