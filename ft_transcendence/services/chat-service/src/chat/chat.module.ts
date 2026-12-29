import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { ChatWsService } from './chat-ws.service.js';
import { ChatController, ChatPresenceController } from './chat.controller.js';
import { ChatService } from './chat.service.js';

@Module({
  imports: [AuthModule],
  controllers: [ChatController, ChatPresenceController],
  providers: [ChatService, ChatWsService],
})
export class ChatModule {}