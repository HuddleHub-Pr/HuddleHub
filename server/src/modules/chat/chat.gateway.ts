import { Logger } from '@nestjs/common';
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: (
      requestOrigin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      const allowedOrigin = process.env.CLIENT_URL;
      callback(null, !requestOrigin || requestOrigin === allowedOrigin);
    },
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  handleConnection(client: Socket): void {
    const userId = client.handshake.auth?.userId as string | undefined;
    this.logger.log(
      `Client connected: ${client.id} (userId=${userId ?? 'guest'})`,
    );
    client.emit('connected', { socketId: client.id, userId });
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('state')
  onState() {
    return { event: 'state', data: { ok: true } };
  }
}
