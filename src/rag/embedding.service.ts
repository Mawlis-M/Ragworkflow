import { Injectable } from '@nestjs/common';

@Injectable()
export class EmbeddingService {
  async generateEmbedding(text: string): Promise<number[]> {
    // call your embedding API here
    // return vector array
    return [];
  }
}
