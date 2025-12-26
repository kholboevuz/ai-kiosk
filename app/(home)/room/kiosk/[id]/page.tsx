'use client';
import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useParams } from 'next/navigation';

type VideoType = 'starter' | 'hi' | 'talking';

const InfoPanel: React.FC = () => {
    const searchParams = useParams();
    const kioskId = searchParams?.id as string;

    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [currentText, setCurrentText] = useState('');
    const [socketConnected, setSocketConnected] = useState(false);
    const [currentVideo, setCurrentVideo] = useState<VideoType>('starter');
    const [isFirstGreeting, setIsFirstGreeting] = useState(true);

    const socketRef = useRef<Socket | null>(null);
    const starterVideoRef = useRef<HTMLVideoElement | null>(null);
    const hiVideoRef = useRef<HTMLVideoElement | null>(null);
    const talkingVideoRef = useRef<HTMLVideoElement | null>(null);

    // Socket.IO ulanishi
    useEffect(() => {
        const initSocket = async () => {
            await fetch('/api/socket');
            const socket = io({
                path: '/api/socket',
            });

            socket.on('connect', () => {
                console.log('Info Panel Socket connected:', socket.id);
                setSocketConnected(true);
                socket.emit('join_kiosk', kioskId);
            });

            socket.on('disconnect', () => {
                console.log('Info Panel Socket disconnected');
                setSocketConnected(false);
            });

            socket.on('avatar_listen', (data: { isListening: boolean }) => {
                setIsListening(data.isListening);
                if (!data.isListening) {
                    setIsSpeaking(false);
                    setCurrentText('');
                }
            });

            // AI javob boshlandi
            socket.on('avatar_speak_start', (data: { text: string }) => {
                setIsSpeaking(true);
                setCurrentText(data.text);

                // Salomlashuvni tekshirish
                const isGreeting = checkIfGreeting(data.text);

                if (isGreeting && isFirstGreeting) {
                    // Birinchi marta salomlashuvda - HI video
                    setCurrentVideo('hi');
                    setIsFirstGreeting(false);
                } else {
                    // Oddiy gapirish - TALKING video
                    setCurrentVideo('talking');
                }
            });

            socket.on('avatar_speak_end', () => {
                setIsSpeaking(false);
                setCurrentText('');
                // Gapirib bo'lgandan keyin STARTER'ga qaytish
                setCurrentVideo('starter');
            });

            socketRef.current = socket;
        };

        initSocket();

        return () => {
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [kioskId]);

    // Salomlashuvni aniqlash funksiyasi
    const checkIfGreeting = (text: string): boolean => {
        const greetingPhrases = [
            'assalomu alaykum',
            'assalom',
            'salom',
            'xush kelibsiz',
            'kutib oladi',
        ];

        const lowerText = text.toLowerCase();
        return greetingPhrases.some(phrase => lowerText.includes(phrase));
    };

    // Video'larni boshqarish
    useEffect(() => {
        const starterVideo = starterVideoRef.current;
        const hiVideo = hiVideoRef.current;
        const talkingVideo = talkingVideoRef.current;

        if (!starterVideo || !hiVideo || !talkingVideo) return;

        // Barcha video'larni to'xtatish
        const pauseAll = () => {
            [starterVideo, hiVideo, talkingVideo].forEach(video => {
                if (!video.paused) {
                    video.pause();
                }
            });
        };

        // Kerakli video'ni o'ynatish
        const playVideo = (video: HTMLVideoElement) => {
            pauseAll();
            video.currentTime = 0; // Boshidan boshlash
            video.play().catch(console.error);
        };

        // Video o'zgarishiga qarab boshqarish
        if (currentVideo === 'starter') {
            starterVideo.style.opacity = '1';
            hiVideo.style.opacity = '0';
            talkingVideo.style.opacity = '0';
            if (starterVideo.paused) {
                starterVideo.play().catch(console.error);
            }
        } else if (currentVideo === 'hi') {
            starterVideo.style.opacity = '0';
            hiVideo.style.opacity = '1';
            talkingVideo.style.opacity = '0';
            playVideo(hiVideo);
        } else if (currentVideo === 'talking') {
            starterVideo.style.opacity = '0';
            hiVideo.style.opacity = '0';
            talkingVideo.style.opacity = '1';
            if (talkingVideo.paused) {
                talkingVideo.play().catch(console.error);
            }
        }
    }, [currentVideo]);

    // Hi video tugagandan keyin talking'ga o'tish
    useEffect(() => {
        const hiVideo = hiVideoRef.current;
        if (!hiVideo) return;

        const handleHiVideoEnd = () => {
            if (isSpeaking && currentVideo === 'hi') {
                // Hi video tugadi, talking'ga o'tish
                setCurrentVideo('talking');
            }
        };

        hiVideo.addEventListener('ended', handleHiVideoEnd);
        return () => hiVideo.removeEventListener('ended', handleHiVideoEnd);
    }, [isSpeaking, currentVideo]);

    // Auto-play starter video on mount
    useEffect(() => {
        if (starterVideoRef.current) {
            starterVideoRef.current.play().catch(console.error);
        }
    }, []);

    return (
        <div className="h-screen w-screen bg-black relative overflow-hidden flex items-center justify-center">
            {/* 9:16 Format Container */}
            <div className="relative w-full h-full max-w-[56.25vh] bg-gradient-to-br from-blue-900 via-slate-900 to-purple-900">

                {/* STARTER Video - Jim turish (kutish holati) */}
                <video
                    ref={starterVideoRef}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                    src="/video/starter.mp4"
                    loop
                    muted
                    playsInline
                    preload="auto"
                    style={{
                        objectFit: 'cover',
                        opacity: currentVideo === 'starter' ? 1 : 0,
                        zIndex: 1,
                    }}
                />

                {/* HI Video - Salomlashuv (bir marta) */}
                <video
                    ref={hiVideoRef}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                    src="/video/hi.mp4"
                    muted
                    playsInline
                    preload="auto"
                    style={{
                        objectFit: 'cover',
                        opacity: currentVideo === 'hi' ? 1 : 0,
                        zIndex: 2,
                    }}
                />

                {/* TALKING Video - Gapirish (loop) */}
                <video
                    ref={talkingVideoRef}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
                    src="/video/talking.mp4"
                    loop
                    muted
                    playsInline
                    preload="auto"
                    style={{
                        objectFit: 'cover',
                        opacity: currentVideo === 'talking' ? 1 : 0,
                        zIndex: 2,
                    }}
                />

                {/* Video overlay effects faqat gapirganida */}
                {isSpeaking && (
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 via-transparent to-purple-600/20 animate-pulse pointer-events-none"
                        style={{ zIndex: 3 }} />
                )}

                {/* Connection status - burchakda */}
                <div className="absolute top-4 right-4 z-50">
                    <div className={`px-3 py-1.5 rounded-full backdrop-blur-xl border ${socketConnected
                        ? 'bg-green-500/30 border-green-500/50'
                        : 'bg-red-500/30 border-red-500/50'
                        }`}>
                        <div className="flex items-center space-x-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${socketConnected ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
                            <span className="text-[10px] font-medium text-white">
                                {socketConnected ? 'Online' : 'Offline'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Kiosk ID - chap burchakda */}
                <div className="absolute top-4 left-4 z-50">
                    <div className="px-3 py-1.5 rounded-full backdrop-blur-xl bg-white/10 border border-white/30">
                        <span className="text-[10px] font-medium text-white">ID: {kioskId}</span>
                    </div>
                </div>

                {/* Video indicator - debug uchun */}
                <div className="absolute top-16 left-4 z-50">
                    <div className="px-3 py-1.5 rounded-full backdrop-blur-xl bg-purple-500/30 border border-purple-500/50">
                        <span className="text-[10px] font-medium text-white">
                            {currentVideo === 'starter' ? '🟢 Starter' :
                                currentVideo === 'hi' ? '👋 Salom' :
                                    '💬 Talking'}
                        </span>
                    </div>
                </div>

                {/* Status indicator - pastda */}
                <div className="absolute bottom-0 left-0 right-0 z-40">
                    <div className="bg-gradient-to-t from-black/80 via-black/50 to-transparent pt-20 pb-6 px-6">
                        <div className="text-center space-y-3">
                            <div className="flex items-center justify-center space-x-2">
                                {isSpeaking ? (
                                    <>
                                        <div className="flex space-x-1">
                                            <div className="w-1 h-6 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                                            <div className="w-1 h-8 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                                            <div className="w-1 h-5 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                                            <div className="w-1 h-7 bg-blue-400 rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
                                        </div>
                                        <p className="text-white text-lg font-semibold">
                                            {currentVideo === 'hi' ? 'Salom bermoqda...' : 'Javob bermoqda...'}
                                        </p>
                                    </>
                                ) : isListening ? (
                                    <>
                                        <div className="flex space-x-1">
                                            <div className="w-1 h-4 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                                            <div className="w-1 h-6 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '150ms' }} />
                                            <div className="w-1 h-3 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                                            <div className="w-1 h-5 bg-green-400 rounded-full animate-pulse" style={{ animationDelay: '450ms' }} />
                                        </div>
                                        <p className="text-white text-lg font-semibold">Tinglamoqda...</p>
                                    </>
                                ) : (
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" />
                                        <p className="text-white/70 text-lg font-medium">Kutmoqda...</p>
                                    </div>
                                )}
                            </div>

                            {currentText && isSpeaking && (
                                <div className="max-w-sm mx-auto">
                                    <div className="px-4 py-2.5 bg-white/10 backdrop-blur-xl rounded-xl border border-white/20">
                                        <p className="text-white/90 text-xs leading-relaxed line-clamp-2">
                                            {currentText}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Speaking wave effect - ekran chetlarida */}
                {isSpeaking && (
                    <>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col space-y-2 pl-2 z-30">
                            <div className="w-1 h-12 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '0ms' }} />
                            <div className="w-1 h-16 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                            <div className="w-1 h-10 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
                            <div className="w-1 h-14 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '600ms' }} />
                        </div>

                        <div className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col space-y-2 pr-2 z-30">
                            <div className="w-1 h-12 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '100ms' }} />
                            <div className="w-1 h-16 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '300ms' }} />
                            <div className="w-1 h-10 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '500ms' }} />
                            <div className="w-1 h-14 bg-blue-400/60 rounded-full animate-pulse" style={{ animationDelay: '700ms' }} />
                        </div>
                    </>
                )}

                {/* Idle breathing effect - faqat starter holatida */}
                {!isSpeaking && !isListening && currentVideo === 'starter' && (
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-600/5 to-transparent animate-pulse pointer-events-none z-20"
                        style={{ animationDuration: '4s' }} />
                )}
            </div>
        </div>
    );
};

export default InfoPanel