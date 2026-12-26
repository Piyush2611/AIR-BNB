import { Body, Controller, Get, NotFoundException, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { randomUUID } from 'crypto';
import { IsString, MinLength } from 'class-validator';
import { DataStoreService } from '../../data/data-store.service';

class SendMessageDto {
  @IsString()
  threadId: string;

  @IsString()
  @MinLength(1)
  text: string;
}

@ApiTags('Messages & Inbox')
@Controller('messages')
export class MessagesController {
  constructor(private readonly store: DataStoreService) {}

  @Get()
  getThreads() {
    return { threads: this.store.threads };
  }

  @Post()
  sendMessage(@Body() dto: SendMessageDto) {
    const thread = this.store.threads.find((t) => t.id === dto.threadId);
    if (!thread) throw new NotFoundException('Thread not found');

    const msg = {
      id: randomUUID(),
      sender: 'guest' as const,
      text: dto.text,
      timestamp: 'Just now',
    };
    thread.messages.push(msg);
    thread.unread = false;
    return { thread, message: msg };
  }
}
