import { connectDB } from "@/config/dbconn";
import KnowledgeDocumentModel from "@/models/knowledge-document";
import { NextRequest, NextResponse } from "next/server";
import { qdrant } from "@/lib/qdrant";

export async function DELETE(req: NextRequest) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { success: false, message: "ID topilmadi" },
                { status: 400 }
            );
        }

        // 1️⃣ MongoDB dan o‘chiramiz
        const doc = await KnowledgeDocumentModel.findByIdAndDelete(id);

        if (!doc) {
            return NextResponse.json(
                { success: false, message: "Ma’lumot topilmadi" },
                { status: 404 }
            );
        }

        // 2️⃣ Qdrant dan o‘chiramiz (documentId bo‘yicha)
        await qdrant.delete("knowledge_base", {
            filter: {
                must: [
                    {
                        key: "documentId",
                        match: { value: id },
                    },
                ],
            },
        });

        return NextResponse.json({
            success: true,
            message: "Ma’lumot MongoDB va AI bilimlar bazasidan o‘chirildi",
        });

    } catch (error) {
        console.error("DELETE /admin/knowledge/delete error:", error);
        return NextResponse.json(
            {
                success: false,
                message: "Ma’lumotni o‘chirishda xatolik",
            },
            { status: 500 }
        );
    }
}
