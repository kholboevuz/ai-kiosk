import mongoose, { Schema, Document, Model } from "mongoose";

export interface IKiosk extends Document {
    name: string;
    kiosk_id: string;
    password: string;
    room_id: string;
    is_active: boolean;
    created_at: Date;
}

const KioskSchema = new Schema<IKiosk>({
    name: { type: String, required: true },
    kiosk_id: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    room_id: { type: String, required: true },
    is_active: { type: Boolean, default: true },
    created_at: { type: Date, default: Date.now },
});

const KioskModel: Model<IKiosk> =
    mongoose.models.Kiosk || mongoose.model<IKiosk>("Kiosk", KioskSchema);

export default KioskModel;
