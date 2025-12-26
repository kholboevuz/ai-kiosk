import { Server as IOServer, Socket } from "socket.io";

let io: IOServer | null = null;

export function initSocket(server: any) {
    if (io) return io;

    io = new IOServer(server, {
        cors: {
            origin: "*",
        },
    });

    io.on("connection", (socket: Socket) => {
        console.log("Socket connected:", socket.id);

        socket.on("join_room", ({ room_id, kiosk_id, type }) => {
            if (!room_id) return;

            socket.join(room_id);
            console.log(`🏠 ${type} (${kiosk_id}) joined ${room_id}`);

            io?.to(room_id).emit("system:status", {
                type,
                status: "online",
            });
        });

        socket.on("ai:start", ({ room_id }) => {
            io?.to(room_id).emit("ai:start");
        });

        socket.on("ai:text", ({ room_id, text }) => {
            io?.to(room_id).emit("ai:text", { text });
        });

        socket.on("ai:stop", ({ room_id }) => {
            io?.to(room_id).emit("ai:stop");
        });

        socket.on("disconnect", () => {
            console.log("❌ Socket disconnected:", socket.id);
        });
    });

    return io;
}

export function getIO() {
    if (!io) {
        throw new Error("Socket.io not initialized");
    }
    return io;
}
