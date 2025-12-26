// pages/api/socket.ts
import { NextApiResponseServerIO } from '@/types/socket';
import { Server as NetServer } from 'http';
import { NextApiRequest } from 'next';
import { Server as ServerIO } from 'socket.io';

export const config = {
    api: {
        bodyParser: false,
    },
};

const SocketHandler = (req: NextApiRequest, res: NextApiResponseServerIO) => {
    if (res.socket.server.io) {
        console.log('Socket is already running');
        res.end();
        return;
    }

    console.log('Socket is initializing');
    const io = new ServerIO(res.socket.server as any, {
        path: '/api/socket',
        addTrailingSlash: false,
        cors: {
            origin: '*',
        },
    });

    res.socket.server.io = io;

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        // Kiosk ID bo'yicha xonaga qo'shilish
        socket.on('join_kiosk', (kioskId: string) => {
            socket.join(`kiosk_${kioskId}`);
            console.log(`Socket ${socket.id} joined kiosk_${kioskId}`);
        });

        // Audio boshlanishi
        socket.on('audio_start', (data: { kioskId: string; text: string }) => {
            console.log('Audio started:', data);
            io.to(`kiosk_${data.kioskId}`).emit('avatar_speak_start', {
                text: data.text,
                timestamp: Date.now(),
            });
        });

        // Audio tugashi
        socket.on('audio_end', (data: { kioskId: string }) => {
            console.log('Audio ended:', data);
            io.to(`kiosk_${data.kioskId}`).emit('avatar_speak_end', {
                timestamp: Date.now(),
            });
        });

        // Foydalanuvchi gapira boshladi
        socket.on('user_speaking', (data: { kioskId: string; isListening: boolean }) => {
            io.to(`kiosk_${data.kioskId}`).emit('avatar_listen', {
                isListening: data.isListening,
                timestamp: Date.now(),
            });
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    res.end();
};

export default SocketHandler;