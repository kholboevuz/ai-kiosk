import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/config/dbconn";
import KioskModel from "@/models/kiosk.models";

export async function POST(req: NextRequest) {
    await connectDB();

    const { kiosk_id, password } = await req.json();

    const kiosk = await KioskModel.findOne({
        kiosk_id,
        password,
        is_active: true,
    });

    if (!kiosk) {
        return NextResponse.json(
            { success: false },
            { status: 401 }
        );
    }

    return NextResponse.json({
        success: true,
        room_id: kiosk.room_id,
    });
}
