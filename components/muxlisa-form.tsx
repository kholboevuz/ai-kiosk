'use client'

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import Link from "next/link"
import { useEffect, useState } from "react"
import { axiosClient } from "@/http/axios"
import { toast } from "sonner"

const formSchema = z.object({
    token: z.string().min(1, "Token talab qilinadi"),
})

export function CardMuxlisaForm() {
    const [loading, setLoading] = useState(false)
    const [token, setToken] = useState<string | null>(null)

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            token: "",
        },
    })

    const getToken = async () => {
        try {
            const res = await axiosClient.get("/token/muxlisa")
            if (res.data.success) {
                setToken(res.data.token)
            }
        } catch {
            toast.error("Token olishda xatolik")
        }
    }

    useEffect(() => {
        getToken()
    }, [])

    useEffect(() => {
        if (token) {
            form.setValue("token", token)
        }
    }, [token, form])

    async function onSubmit(values: z.infer<typeof formSchema>) {
        try {
            setLoading(true)
            const res = await axiosClient.post("/token/muxlisa", values)

            if (res.data.success) {
                toast.success(res.data.message)
            } else {
                toast.error(res.data.message)
            }
        } catch {
            toast.error("Xatolik yuz berdi")
        } finally {
            setLoading(false)
        }
    }

    return (
        <Card >
            <CardHeader>
                <CardTitle>TTS/STT modeli uchun token</CardTitle>
                <CardDescription>
                    Iltimos Muxlisa AI platformasidan API key oling va quyidagi formani to‘ldiring.
                </CardDescription>
                <CardAction>
                    <Link href="https://muxlisa.uz/uz/cabinet/api-keys">
                        <Button variant="link">API key olish</Button>
                    </Link>
                </CardAction>
            </CardHeader>

            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <FormField
                            control={form.control}
                            name="token"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Token</FormLabel>
                                    <FormControl>
                                        <Input {...field} disabled={loading} />
                                    </FormControl>
                                    <FormDescription>
                                        Muxlisa AI platformasidan olingan API key ni kiriting.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Yuklanmoqda..." : "Saqlash"}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    )
}
