import mongoose from "mongoose";

const AiAnswerCacheSchema = new mongoose.Schema({
    hash: { type: String, required: true, unique: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    hits: { type: Number, default: 1 }
}, { timestamps: true });

export default mongoose.models.AiAnswerCache
    || mongoose.model("AiAnswerCache", AiAnswerCacheSchema);
