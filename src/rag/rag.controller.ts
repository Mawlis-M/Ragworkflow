import { Controller, Post, Body } from '@nestjs/common';
import { RagService } from './rag.service';

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('ingest')
  ingest(@Body() body: { title: string; content: string }) {
    return this.ragService.ingestDocument(body.title, body.content);
  }

  @Post('ask')
  ask(@Body() body: { question: string }) {
    return this.ragService.query(body.question);
  }
}
