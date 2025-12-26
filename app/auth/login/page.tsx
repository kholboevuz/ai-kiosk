'use client';

import { LoginForm } from "@/components/login-form";
import Image from "next/image";
import { socket } from "@/lib/socket-client";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const handleLoginSuccess = (room_id: string) => {
    // 1️⃣ Socket orqali room ga qo‘shamiz
    socket.emit("join_room", {
      room_id,
      type: "kiosk",
    });

    // 2️⃣ Kiosk sahifasiga yo‘naltiramiz
    router.push(`/room?id=${room_id}`);
  };

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* LEFT */}
      <div className="flex flex-col gap-4 p-6 md:p-10">
        {/* LOGO */}
        <div className="flex justify-center gap-2 md:justify-start">
          <div className="flex items-center gap-2 font-medium">
            <Image
              src="/logo/logo.png"
              alt="Logo"
              width={180}
              height={180}
              priority
            />
          </div>
        </div>

        {/* FORM */}
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm onSuccess={handleLoginSuccess} />
          </div>
        </div>
      </div>

      {/* RIGHT IMAGE */}
      <div className="bg-muted relative hidden lg:block">
        <img
          src="/images/image-auth.jpg"
          alt="Auth background"
          className="absolute inset-0 h-full w-full object-cover
                     dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
