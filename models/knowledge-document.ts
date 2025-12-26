import mongoose, { Schema, Document, Model } from "mongoose"

export interface IKnowledgeDocument extends Document {
    title: string
    content: string
    source: string
    language: string
    trained: boolean
    created_at: Date
    updated_at: Date
}

const KnowledgeDocumentSchema: Schema<IKnowledgeDocument> = new Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    source: { type: String, default: "textarea" },
    language: { type: String, default: "uz" },
    trained: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
})

const KnowledgeDocumentModel: Model<IKnowledgeDocument> =
    mongoose.models.KnowledgeDocument ||
    mongoose.model<IKnowledgeDocument>("KnowledgeDocument", KnowledgeDocumentSchema)

export default KnowledgeDocumentModel
