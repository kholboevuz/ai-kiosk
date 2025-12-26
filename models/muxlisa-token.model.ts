import mongoose, { Schema, Document, Model } from "mongoose"

export interface IMuxlisatoken extends Document {
    token: string
    created_at: Date
    updated_at: Date
}

const MuxlisatokenSchema: Schema<IMuxlisatoken> = new Schema({
    token: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
})

const MuxlisatokenModel: Model<IMuxlisatoken> =
    mongoose.models.Muxlisatoken || mongoose.model<IMuxlisatoken>("Muxlisatoken", MuxlisatokenSchema)

export default MuxlisatokenModel