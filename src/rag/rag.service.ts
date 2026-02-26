import { Injectable } from '@nestjs/common';
import { cosineSimilarity } from './similarity.utils';
import { EmbeddingService } from './embedding.service';
import * as mysql from 'mysql2/promise';

@Injectable()
export class RagService {
    private connection;

    constructor(private embeddingService: EmbeddingService) {
    }



    chunkText(text: string, size = 300): string[] {
        const words = text.split(' ');
        const chunks: string[] = [];

        for (let i = 0; i < words.length; i += size) {
            chunks.push(words.slice(i, i + size).join(' '));
        }

        return chunks;
    }

    async ingestDocument(title: string, content: string) {
        const [docResult]: any = await this.connection.query(
            'INSERT INTO documents (title, content) VALUES (?, ?)',
            [title, content],
        );

        const documentId = docResult.insertId;
        const chunks = this.chunkText(content);

        for (let i = 0; i < chunks.length; i++) {
            const embedding = await this.embeddingService.generateEmbedding(
                chunks[i],
            );

            await this.connection.query(
                'INSERT INTO document_chunks (document_id, chunk_index, chunk_text, embedding) VALUES (?, ?, ?, ?)',
                [documentId, i, chunks[i], JSON.stringify(embedding)],
            );
        }

        return { message: 'Document indexed successfully' };
    }

    async query(question: string) {
        const queryEmbedding =
            await this.embeddingService.generateEmbedding(question);

        const [rows]: any = await this.connection.query(
            'SELECT id, chunk_text, embedding FROM document_chunks',
        );

        const scored = rows.map((row) => ({
            id: row.id,
            chunk_text: row.chunk_text,
            score: cosineSimilarity(
                queryEmbedding,
                JSON.parse(row.embedding),
            ),
        }));

        const topChunks = scored
            .sort((a, b) => b.score - a.score)
            .slice(0, 5);

        const context = topChunks.map((c) => c.chunk_text).join('\n\n');

        return {
            context,
            message: 'Send this context + question to your LLM',
        };
    }
}
