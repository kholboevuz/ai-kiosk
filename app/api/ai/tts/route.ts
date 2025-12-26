// app/api/ai/tts/route.ts
import { NextRequest, NextResponse } from "next/server";
import MuxlisatokenModel from "@/models/muxlisa-token.model";
import { connectDB } from "@/config/dbconn";
import axios from "axios";
import fs from "fs";
import path from "path";
import crypto from "crypto";

interface TTSRequest {
    text: string;
}

// 🔹 Normalizatsiya
function normalizeText(text: string): string {
    return text
        .toLowerCase()
        .replace(/\*\*/g, '')
        .replace(/\n+/g, ' ')
        .replace(/[^\p{L}\p{N}\s]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
}

// 🔹 Hash
function getTextHash(text: string): string {
    return crypto.createHash("sha256").update(text).digest("hex");
}

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const body: TTSRequest = await req.json();
        if (!body?.text) {
            return NextResponse.json(
                { success: false, message: "Text yuborilmadi" },
                { status: 400 }
            );
        }

        const normalizedText = normalizeText(body.text);
        const hash = getTextHash(normalizedText);

        // 📁 Cache papka
        const cacheDir = path.join(process.cwd(), "public", "tts-cache");
        const audioPath = path.join(cacheDir, `${hash}.mp3`);

        // 📌 Agar audio mavjud bo‘lsa → KESHDAN QAYTAR
        if (fs.existsSync(audioPath)) {
            const audioBuffer = fs.readFileSync(audioPath);
            return new NextResponse(audioBuffer, {
                status: 200,
                headers: {
                    "Content-Type": "audio/mpeg",
                    "X-TTS-Cache": "HIT"
                }
            });
        }

        // ❗ YO‘Q bo‘lsa → Muxlisa chaqiramiz
        const muxlisaTokenDoc = await MuxlisatokenModel.findOne();
        if (!muxlisaTokenDoc?.token) {
            return NextResponse.json(
                { success: false, message: "Muxlisa token topilmadi" },
                { status: 400 }
            );
        }

        const response = await axios.post(
            "https://service.muxlisa.uz/api/v2/tts",
            {
                text: normalizedText,
                speaker: 1
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    "x-api-key": muxlisaTokenDoc.token
                },
                responseType: "arraybuffer",
                timeout: 30000
            }
        );

        // 📁 Cache papkani yaratamiz (agar yo‘q bo‘lsa)
        if (!fs.existsSync(cacheDir)) {
            fs.mkdirSync(cacheDir, { recursive: true });
        }

        // 💾 Audio saqlash
        fs.writeFileSync(audioPath, response.data);

        return new NextResponse(response.data, {
            status: 200,
            headers: {
                "Content-Type": "audio/mpeg",
                "X-TTS-Cache": "MISS"
            }
        });

    } catch (error: any) {
        console.error("POST /api/ai/tts error:", error);

        return NextResponse.json(
            { success: false, message: "Audio yaratishda xatolik" },
            { status: 500 }
        );
    }
}
