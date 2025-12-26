import { connectDB } from "@/config/dbconn";
import KnowledgeDocumentModel from "@/models/knowledge-document";

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { title, content } = await req.json();

        if (!content || content.trim().length === 0) {
            return NextResponse.json(
                { message: "Matn bo‘sh bo‘lishi mumkin emas", success: false },
                { status: 400 }
            );
        }

        const newDocument = new KnowledgeDocumentModel({
            title: title || "Nomsiz hujjat",
            content,
            source: "textarea",
            language: "uz",
            trained: false,
        });

        await newDocument.save();

        return NextResponse.json(
            {
                message: "Ma’lumot muvaffaqiyatli saqlandi va AI bilimlar bazasiga qo‘shishga tayyor",
                success: true,
                id: newDocument._id,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("POST /admin/knowledge/train error:", error);
        return NextResponse.json(
            {
                message: "Ma’lumotlarni saqlashda xatolik yuz berdi",
                success: false,
            },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        await connectDB();

        const documents = await KnowledgeDocumentModel.find()
            .sort({ created_at: -1 });

        return NextResponse.json(
            {
                success: true,
                data: documents,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /admin/knowledge/train error:", error);
        return NextResponse.json(
            {
                message: "Ma’lumotlarni olishda xatolik",
                success: false,
            },
            { status: 500 }
        );
    }
}
