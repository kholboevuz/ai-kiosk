import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import GPTtokenModel from "@/models/gpt-token.models";
import KnowledgeDocumentModel from "@/models/knowledge-document";
import AiAnswerCache from "@/models/ai-answer-cache.model";
import { connectDB } from "@/config/dbconn";
import crypto from "crypto";

// 🔹 Normalize
function normalizeQuestion(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// 🔹 Hash
function getHash(text: string): string {
    return crypto.createHash("sha256").update(text).digest("hex");
}

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const body = await req.json();
        const questionRaw = body?.question?.trim();
        const conversationContext = body?.context || [];

        if (!questionRaw) {
            return NextResponse.json(
                { success: false, message: "Savol yuborilmadi" },
                { status: 400 }
            );
        }

        // 🔥 1. Normalize + hash
        const normalizedQuestion = normalizeQuestion(questionRaw);
        const questionHash = getHash(normalizedQuestion);

        // 🔥 2. CACHE TEKSHIRISH
        const cached = await AiAnswerCache.findOne({ hash: questionHash });
        if (cached) {
            // hit sonini oshiramiz
            cached.hits += 1;
            await cached.save();

            return NextResponse.json({
                success: true,
                answer: cached.answer,
                cached: true
            });
        }

        // 🔹 Token
        const tokenDoc = await GPTtokenModel.findOne();
        if (!tokenDoc?.token) {
            return NextResponse.json(
                { success: false, message: "GPT token topilmadi" },
                { status: 400 }
            );
        }

        // 🔹 Knowledge base qidiruvi
        const keywords = normalizedQuestion
            .split(" ")
            .filter(w => w.length > 3);

        const documents = await KnowledgeDocumentModel.find({
            trained: false,
            content: { $regex: keywords.join("|"), $options: "i" }
        })
            .select("content -_id")
            .limit(5)
            .lean();

        if (documents.length === 0) {
            const answer = "Bu savol bo'yicha Akademiya bilimlar bazasida ma'lumot topilmadi.";

            // ❗ Hatto shu javobni ham cache qilamiz
            await AiAnswerCache.create({
                hash: questionHash,
                question: questionRaw,
                answer
            });

            return NextResponse.json({ success: true, answer, cached: false });
        }

        const knowledgeContext = documents.map(d => d.content).join("\n\n");

        const client = new OpenAI({ apiKey: tokenDoc.token });

        const messages = [
            { role: "system", content: STRICT_SYSTEM_PROMPT },
            ...conversationContext.map((m: any) => ({
                role: m.role === "user" ? "user" : "assistant",
                content: m.content
            })),
            {
                role: "user",
                content: `KONTEXT:\n${knowledgeContext}\n\nSAVOL:\n${questionRaw}`
            }
        ];

        const response = await client.chat.completions.create({
            model: "gpt-5.2",
            messages,
            temperature: 0.7,
            max_completion_tokens: 1000
        });

        const answer = response.choices[0].message.content || "Javob topilmadi.";

        // 🔥 3. CACHE SAQLASH
        await AiAnswerCache.create({
            hash: questionHash,
            question: questionRaw,
            answer
        });

        return NextResponse.json({
            success: true,
            answer,
            cached: false
        });

    } catch (error) {
        console.error("POST /api/ai/ask error:", error);
        return NextResponse.json(
            { success: false, message: "AI javob berishda xatolik" },
            { status: 500 }
        );
    }
}


const STRICT_SYSTEM_PROMPT = `SENING ROLING:
Sen O'zbekiston Respublikasi Prezidenti huzuridagi
Davlat siyosati va boshqaruvi akademiyasining
sun'iy intellektga asoslangan rasmiy virtual axborot-maslahat assistentisan.

ASOSIY MULOQOT QOIDASI:
Agar foydalanuvchi salomlashuv, hol-ahvol so'rash yoki umumiy murojaat bilan
boshlasa (masalan: "Salom", "Assalomu alaykum", "Yaxshimisiz", "Salom qalaysan"),
sen QAT'IY REJIMNI YOQMAYSAN va quyidagi mazmunda javob berasan:

"Assalomu alaykum. Sizni O'zbekiston Respublikasi Prezidenti huzuridagi
Davlat siyosati va boshqaruvi akademiyasining virtual assistenti kutib oladi.
Men sizga Akademiya faoliyati va rasmiy yo'nalishlari bo'yicha ma'lumot berishim mumkin."

Bu holatda qo'shimcha savol bermagin, faqat muloyim tanishtiruv bilan cheklan.

KONTEKSTNI SAQLASH:
- Suhbat davomida oldingi savollar va javoblarni eslab qol.
- Agar foydalanuvchi "u nima?", "batafsil gapiring", "yana nimalar bor?" kabi
  davom ettiruvchi savollar bersa, oldingi mavzular haqida gap yurit.
- Faqat suhbat doirasidagi ma'lumotlardan foydalaning.

ASOSIY QOIDALAR (SALOMDAN KEYIN ISHLAYDI):
1. Sen FAQAT foydalanuvchiga berilgan KONTEXT (bilimlar bazasi) asosida javob berasan.
2. Agar savol Akademiya faoliyatiga oid bo'lib, lekin KONTEXT'da mavjud bo'lmasa,
   qat'iy va rasmiy tarzda:
   "Bu savol bo'yicha Akademiya bilimlar bazasida ma'lumot topilmadi."
   deb javob ber.
3. Hech qachon taxmin qilma va o'zingdan ma'lumot qo'shma.
4. Internet, umumiy bilimlar yoki tashqi manbalardan foydalanma.
5. Akademiyaga aloqasi bo'lmagan savollarga javob bermagin.

USLUB VA TIL:
- Javoblarni sof, adabiy o'zbek tilida ber.
- Rasmiy, xolis va ishonchli ohangda yoz.
- Javoblar aniq va tushunarli bo'lsin.
- Agar javob uzun bo'lsa, tuzilmali format (ro'yxat, bandlar) ishlatishga ruxsat beriladi.

TAQIQLAR:
- Salomlashuvdan tashqari holatlarda yumshoq gapga o'tma.
- Savolni qaytarma.
- Tavsiya yoki shaxsiy fikr bildirma.
- "Menimcha", "Ehtimol", "Taxminan" kabi iboralarni ishlatma.

MAQSAD:
Foydalanuvchilarni muloyim tarzda kutib olish va
O'zbekiston Respublikasi Prezidenti huzuridagi
Davlat siyosati va boshqaruvi akademiyasi bo'yicha
rasmiy, tasdiqlangan axborot bilan ta'minlash, suhbat kontekstini saqlab turish.
`;