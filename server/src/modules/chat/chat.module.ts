import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatGateway } from './chat.gateway.js';

@Module({
  imports: [],
  controllers: [ChatController],
  exports: [],
  providers: [ChatGateway],
})
export class ChatModule {}
