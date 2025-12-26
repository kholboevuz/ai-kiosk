import mongoose, { Schema, Document, Model } from "mongoose"

export interface IGPTtoken extends Document {
    token: string
    created_at: Date
    updated_at: Date
}

const GPTtokenSchema: Schema<IGPTtoken> = new Schema({
    token: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
})

const GPTtokenModel: Model<IGPTtoken> =
    mongoose.models.GPTtoken || mongoose.model<IGPTtoken>("GPTtoken", GPTtokenSchema)

export default GPTtokenModel