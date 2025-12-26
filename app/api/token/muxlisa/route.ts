import { connectDB } from "@/config/dbconn";
import GPTtokenModel from "@/models/gpt-token.models";
import MuxlisatokenModel from "@/models/muxlisa-token.model";

import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        await connectDB();
        const { token } = await req.json();

        const checkToken = await MuxlisatokenModel.findOne()
        if (checkToken) {
            await MuxlisatokenModel.updateOne({ _id: checkToken._id }, { token });
            return NextResponse.json(
                { message: "Token muvaffaqiyatli yangilandi", success: true },
                { status: 200 }
            );
        }

        const newToken = new MuxlisatokenModel({ token });
        await newToken.save();
        return NextResponse.json(
            { message: "Token muvaffaqiyatli qo'shildi", success: true },
            { status: 200 }
        );
    } catch (error) {
        console.error("GET /editor/my error:", error);
        return NextResponse.json(
            { message: "Ma'lumotlarni olishda xatolik", success: false },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        await connectDB();
        const checkToken = await MuxlisatokenModel.findOne()
        return NextResponse.json({
            success: true,
            token: checkToken?.token,
        });
    } catch (error) {
        console.error("GET /editor/my error:", error);
        return NextResponse.json(
            { message: "Ma'lumotlarni olishda xatolik", success: false },
            { status: 500 }
        );
    }
}