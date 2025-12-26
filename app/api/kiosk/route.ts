import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/config/dbconn";
import KioskModel from "@/models/kiosk.models";
import crypto from "crypto";

export async function POST(req: NextRequest) {
    try {
        await connectDB();

        const { name, password } = await req.json();
        if (!name || !password) {
            return NextResponse.json(
                { success: false, message: "Ma’lumotlar to‘liq emas" },
                { status: 400 }
            );
        }
        function getRandomInt(maxLength: number) {
            return Math.floor(Math.random() * maxLength);
        }
        const kiosk_id = `kiosk_${getRandomInt(10000)}`;
        const room_id = `room_${crypto.randomUUID()}`;

        const kiosk = await KioskModel.create({
            name,
            kiosk_id,
            password,
            room_id,
        });

        return NextResponse.json({
            success: true,
            kiosk: {
                kiosk_id,
                room_id,
            },
        });

    } catch (err) {
        return NextResponse.json(
            { success: false, message: "Kiosk yaratishda xatolik" },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        await connectDB();

        const kiosks = await KioskModel.find({
            is_active: true,
        });

        return NextResponse.json({
            success: true,
            data: kiosks,
        });

    } catch (err) {
        return NextResponse.json(
            { success: false, message: "Kiosk yaratishda xatolik" },
            { status: 500 }
        );
    }
}

export async function DELETE(req: NextRequest) {
    try {
        await connectDB();

        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { success: false, message: "Kiosk ID yo‘q" },
                { status: 400 }
            );
        }

        const kiosk = await KioskModel.findOne({
            _id: id,
        });

        if (!kiosk) {
            return NextResponse.json(
                { success: false, message: "Kiosk mavjud emas" },
                { status: 400 }
            );
        }

        await KioskModel.updateOne(
            { _id: id },
            { is_active: false }
        );

        return NextResponse.json({
            success: true,
            message: "Kiosk o‘chirildi",
        });

    } catch (err) {
        return NextResponse.json(
            { success: false, message: "Kiosk o‘chirishda xatolik" },
            { status: 500 }
        );
    }
}