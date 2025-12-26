'use client'

import { useEffect, useState } from "react"
import { toast } from "sonner"

import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card"
import { axiosClient } from "@/http/axios"

interface KnowledgeItem {
    _id: string
    title: string
    content: string
    trained: boolean
    created_at: string
}

export default function KnowledgePage() {
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [loading, setLoading] = useState(false)
    const [items, setItems] = useState<KnowledgeItem[]>([])

    const fetchKnowledge = async () => {
        const res = await axiosClient.get("/knowledge/train")
        setItems(res.data.data)
        setLoading(false)
    }

    useEffect(() => {
        fetchKnowledge()
    }, [])

    const trainAI = async () => {
        if (!content.trim()) {
            toast.error("Matn bo‘sh bo‘lmasin")
            return
        }

        setLoading(true)

        await axiosClient.post("/knowledge/train", {
            title,
            content,
        })

        toast.success("Ma’lumot muvaffaqiyatli saqlandi va AI bilimlar bazasiga qo‘shishga tayyor")

        setTitle("")
        setContent("")
        setLoading(false)
        fetchKnowledge()
    }
    const deleteKnowledge = async (id: string) => {
        if (!confirm("Bu ma’lumotni butunlay o‘chirmoqchimisiz?")) return;

        try {
            await axiosClient.delete(`/knowledge/delete?id=${id}`);
            toast.success("Ma’lumot muvaffaqiyatli o‘chirildi");
            fetchKnowledge();
        } catch (error) {
            toast.error("Ma’lumotni o‘chirishda xatolik");
        }
    };

    return (
        <div className="h-full ">
            <h1 className="text-2xl font-bold text-white">
                AI Knowledge boshqaruvi
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">

                {/* === ADD KNOWLEDGE === */}
                <Card >
                    <CardHeader>
                        <CardTitle>Yangi bilim qo‘shish</CardTitle>
                        <CardDescription>
                            AI o‘rganishi uchun matn kiriting
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-4">
                        <Input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Sarlavha (ixtiyoriy)"
                        />

                        <Textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Bu yerga AI o‘rganishi kerak bo‘lgan matnni kiriting..."
                            className="min-h-[240px] resize-none"
                        />

                        <Button
                            onClick={trainAI}
                            disabled={loading}
                            className="w-full"
                        >
                            {loading ? "AI o‘rganmoqda..." : "AI ga o‘qitish"}
                        </Button>
                    </CardContent>
                </Card>

                {/* === KNOWLEDGE LIST === */}
                <Card >
                    <CardHeader>
                        <CardTitle>Kiritilgan bilimlar</CardTitle>
                        <CardDescription>
                            Oldin o‘qitilgan bilimlar ro‘yxati
                        </CardDescription>
                    </CardHeader>

                    <CardContent className="flex-1 overflow-y-auto space-y-3 pr-2">
                        {items.length === 0 && (
                            <p className="text-sm text-slate-400">
                                Hozircha ma’lumotlar yo‘q
                            </p>
                        )}

                        {items.map(item => (
                            <div
                                key={item._id}
                                className="
            rounded-lg border border-border 
            bg-background
            p-4 space-y-2
            transition hover:bg-muted
        "
                            >
                                <div className="flex items-center justify-between">
                                    <h3 className="font-medium text-foreground">
                                        {item.title || "Nomsiz hujjat"}
                                    </h3>

                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`text-xs px-2 py-1 rounded-full
            ${item.trained
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                                }`}
                                        >
                                            {item.trained ? "AI o‘rgangan" : "Kutilmoqda"}
                                        </span>

                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => deleteKnowledge(item._id)}
                                        >
                                            O‘chirish
                                        </Button>
                                    </div>
                                </div>


                                <p className="text-sm text-muted-foreground line-clamp-3">
                                    {item.content}
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    {new Date(item.created_at).toLocaleString()}
                                </p>
                            </div>
                        ))}

                    </CardContent>
                </Card>

            </div>
        </div>
    )
}
