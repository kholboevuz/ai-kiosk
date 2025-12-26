import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server as SocketIOServer } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
    const server = createServer((req, res) => {
        const parsedUrl = parse(req.url!, true);
        handle(req, res, parsedUrl);
    });

    // 🔥 SOCKET.IO shu yerda
    const io = new SocketIOServer(server, {
        path: "/api/socket",
        cors: {
            origin: "*",
        },
    });

    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        socket.on("join_kiosk", (kioskId: string) => {
            socket.join(`kiosk_${kioskId}`);
        });

        socket.on("audio_start", (data) => {
            io.to(`kiosk_${data.kioskId}`).emit("avatar_speak_start", data);
        });

        socket.on("audio_end", (data) => {
            io.to(`kiosk_${data.kioskId}`).emit("avatar_speak_end", data);
        });
    });

    server.listen(6578, () => {
        console.log("🚀 Server ready on http://localhost:3000");
    });
});
