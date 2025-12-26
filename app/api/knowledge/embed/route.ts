import { connectDB } from "@/config/dbconn";

import GPTtokenModel from "@/models/gpt-token.models";
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { qdrant } from "@/lib/qdrant";
import KnowledgeDocumentModel from "@/models/knowledge-document";

function chunkText(text: string, size = 600) {
    const chunks = [];
    for (let i = 0; i < text.length; i += size) {
        chunks.push(text.slice(i, i + size));
    }
    return chunks;
}

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const tokenDoc = await GPTtokenModel.findOne();
        if (!tokenDoc?.token) {
            return NextResponse.json(
                { message: "GPT token topilmadi", success: false },
                { status: 400 }
            );
        }

        const openai = new OpenAI({ apiKey: tokenDoc.token });

        const documents = await KnowledgeDocumentModel.find({ trained: false });

        for (const doc of documents) {
            const chunks = chunkText(doc.content);

            for (let i = 0; i < chunks.length; i++) {
                const embeddingResponse = await openai.embeddings.create({
                    model: "text-embedding-3-large",
                    input: chunks[i],
                });

                const vector = embeddingResponse.data[0].embedding;

                await qdrant.upsert("knowledge_base", {
                    points: [
                        {
                            id: `${doc._id}_${i}`,
                            vector,
                            payload: {
                                documentId: doc._id.toString(),
                                title: doc.title,
                                content: chunks[i],
                                language: doc.language,
                            },
                        },
                    ],
                });
            }

            doc.trained = true;
            await doc.save();
        }

        return NextResponse.json({
            success: true,
            message: "Ma’lumotlar Qdrant orqali AI bilimlar bazasiga qo‘shildi",
        });

    } catch (error) {
        console.error("POST /admin/knowledge/embed error:", error);
        return NextResponse.json(
            { message: "Qdrant embeddingda xatolik", success: false },
            { status: 500 }
        );
    }
}
