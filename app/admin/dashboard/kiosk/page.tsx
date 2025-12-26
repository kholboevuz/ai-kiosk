'use client';

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { axiosClient } from "@/http/axios";


import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Plus, Trash } from "lucide-react";

/* ================= TYPES ================= */

interface Kiosk {
    _id: string;
    name: string;
    kiosk_id: string;
    room_id: string;
    created_at: string;
}

/* ================= PAGE ================= */

export default function KioskPage() {
    const [kiosks, setKiosks] = useState<Kiosk[]>([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);


    const kioskSchema = z.object({
        name: z.string().min(3, "Kiosk nomi kamida 3 ta belgidan iborat bo‘lsin"),
        password: z.string().min(4, "Parol kamida 4 ta belgidan iborat bo‘lsin"),
    });

    type KioskFormValues = z.infer<typeof kioskSchema>;
    /* ===== FORM ===== */
    const form = useForm<KioskFormValues>({
        resolver: zodResolver(kioskSchema),
        defaultValues: {
            name: "",
            password: "",
        },
    });

    /* ===== FETCH ===== */
    const fetchKiosks = async () => {
        const res = await axiosClient.get("/kiosk");
        setKiosks(res.data.data);
    };

    useEffect(() => {
        fetchKiosks();
    }, []);

    /* ===== CREATE ===== */
    const onSubmit = async (values: KioskFormValues) => {
        try {
            setLoading(true);

            await axiosClient.post("/kiosk", values);

            toast.success("Kiosk muvaffaqiyatli qo‘shildi");
            setOpen(false);
            form.reset();
            fetchKiosks();

        } catch {
            toast.error("Kiosk qo‘shishda xatolik");
        } finally {
            setLoading(false);
        }
    };



    /* ===== DELETE ===== */
    const deleteKiosk = async (id: string) => {
        if (!confirm("Kioskni o‘chirmoqchimisiz?")) return;

        try {
            await axiosClient.delete(`/kiosk?id=${id}`);
            toast.success("Kiosk o‘chirildi");
            fetchKiosks();
        } catch {
            toast.error("O‘chirishda xatolik");
        }
    };

    /* ================= UI ================= */

    return (
        <div className="space-y-6">
            {/* HEADER */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-white">
                    Kiosklar boshqaruvi
                </h1>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2" />
                            Kiosk qo‘shish
                        </Button>
                    </DialogTrigger>

                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Yangi kiosk qo‘shish</DialogTitle>
                        </DialogHeader>

                        <Form {...form}>
                            <form
                                onSubmit={form.handleSubmit(onSubmit)}
                                className="space-y-4"
                            >
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Kiosk nomi</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Masalan: 1-qavat kiosk" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Kiosk paroli</FormLabel>
                                            <FormControl>
                                                <Input type="password" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={loading}
                                >
                                    {loading ? "Saqlanmoqda..." : "Saqlash"}
                                </Button>
                            </form>
                        </Form>
                    </DialogContent>
                </Dialog>
            </div>

            {/* TABLE */}
            <div className="rounded-xl border border-border bg-background">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Kiosk nomi</TableHead>
                            <TableHead>Kiosk ID</TableHead>
                            <TableHead>Room ID</TableHead>
                            <TableHead>Yaratilgan sana</TableHead>
                            <TableHead className="text-right">Amallar</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {kiosks.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center text-muted-foreground">
                                    Hozircha kiosklar yo‘q
                                </TableCell>
                            </TableRow>
                        )}

                        {kiosks.map((kiosk) => (
                            <TableRow key={kiosk._id}>
                                <TableCell>{kiosk.name}</TableCell>
                                <TableCell className="text-xs">{kiosk.kiosk_id}</TableCell>
                                <TableCell className="text-xs">{kiosk.room_id}</TableCell>
                                <TableCell>
                                    {new Date(kiosk.created_at).toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => deleteKiosk(kiosk._id)}
                                    >
                                        <Trash className="w-4 h-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
