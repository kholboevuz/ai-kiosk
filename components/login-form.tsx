'use client';

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { axiosClient } from "@/http/axios";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export function LoginForm({
  className,
  onSuccess,
  ...props
}: React.ComponentProps<"form"> & {
  onSuccess?: (room_id: string) => void;
}) {
  const kioskLoginSchema = z.object({
    kiosk_id: z.string().min(1, "Kiosk ID majburiy"),
    password: z.string().min(3, "Parol kamida 3 ta belgidan iborat bo‘lsin"),
  });

  type KioskLoginValues = z.infer<typeof kioskLoginSchema>;
  const form = useForm<KioskLoginValues>({
    resolver: zodResolver(kioskLoginSchema),
    defaultValues: {
      kiosk_id: "",
      password: "",
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    register,
  } = form;

  const onSubmit = async (values: KioskLoginValues) => {
    try {
      const res = await axiosClient.post("/kiosk/auth", values);

      toast.success("Kiosk muvaffaqiyatli ulandi");

      // room_id ni parent componentga uzatamiz
      onSuccess?.(res.data.room_id);

    } catch (err: any) {
      toast.error("Kiosk ID yoki parol noto‘g‘ri");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        {/* HEADER */}
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">
            Kiosk uchun AI yordamchisi
          </h1>
          <p className="text-muted-foreground text-sm">
            Kiosk ID va parol orqali tizimga kiring
          </p>
        </div>

        {/* KIOSK ID */}
        <Field>
          <FieldLabel>Kiosk ID</FieldLabel>
          <Input
            placeholder="Masalan: a3f9-21bc..."
            {...register("kiosk_id")}
          />
        </Field>

        {/* PASSWORD */}
        <Field>
          <FieldLabel>Parol</FieldLabel>
          <Input
            type="password"
            placeholder="••••••"
            {...register("password")}
          />
        </Field>

        {/* SUBMIT */}
        <Field>
          <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Ulanmoqda..." : "Kirish"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
