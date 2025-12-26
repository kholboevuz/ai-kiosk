'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, RotateCcw, Power, User, Bot, Volume2 } from 'lucide-react';
import Image from 'next/image';
import { axiosClient } from '@/http/axios';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { io, Socket } from 'socket.io-client';
import { useParams } from 'next/navigation';

interface Message {
    id: number;
    type: 'user' | 'bot';
    text: string;
    timestamp: string;
    cached?: boolean;
    isTyping?: boolean;
}

interface SpeechRecognitionEvent extends Event {
    resultIndex: number;
    results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
    error: string;
}

interface SpeechRecognition extends EventTarget {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    start(): void;
    stop(): void;
    onresult: (event: SpeechRecognitionEvent) => void;
    onerror: (event: SpeechRecognitionErrorEvent) => void;
    onend: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: new () => SpeechRecognition;
        webkitSpeechRecognition: new () => SpeechRecognition;
    }
}

const MAX_AUDIO_TEXT_LENGTH = 400;

const ProfessionalVoiceChat: React.FC = () => {
    const searchParams = useParams();
    const kioskId = searchParams?.id as string

    const [isListening, setIsListening] = useState<boolean>(false);
    const [currentTranscript, setCurrentTranscript] = useState<string>('');
    const [liveTranscript, setLiveTranscript] = useState<string>('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [conversationHistory, setConversationHistory] = useState<Array<{ role: string; content: string }>>([]);
    const [isProcessing, setIsProcessing] = useState<boolean>(false);
    const [voiceActivity, setVoiceActivity] = useState<number>(0);
    const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
    const [socketConnected, setSocketConnected] = useState<boolean>(false);

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const micStreamRef = useRef<MediaStream | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const chatEndRef = useRef<HTMLDivElement | null>(null);
    const lastSpeechTimeRef = useRef<number>(Date.now());
    const speechBufferRef = useRef<string>('');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const socketRef = useRef<Socket | null>(null);

    // Socket.IO ulanishi
    useEffect(() => {
        const initSocket = async () => {
            await fetch('/api/socket');
            const socket = io({
                path: '/api/socket',
            });

            socket.on('connect', () => {
                console.log('Socket connected:', socket.id);
                setSocketConnected(true);
                socket.emit('join_kiosk', kioskId);
            });

            socket.on('disconnect', () => {
                console.log('Socket disconnected');
                setSocketConnected(false);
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

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, liveTranscript]);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition();
                recognitionRef.current.continuous = true;
                recognitionRef.current.interimResults = true;
                recognitionRef.current.lang = 'uz-UZ';

                recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
                    let interimText = '';
                    let finalText = '';

                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const transcript = event.results[i][0].transcript;
                        if (event.results[i].isFinal) {
                            finalText += transcript + ' ';
                            lastSpeechTimeRef.current = Date.now();
                        } else {
                            interimText += transcript;
                        }
                    }

                    if (finalText) {
                        speechBufferRef.current += finalText;
                        setCurrentTranscript(speechBufferRef.current);
                        setLiveTranscript(speechBufferRef.current + interimText);
                        resetSmartSilenceTimer();
                    } else {
                        setLiveTranscript(speechBufferRef.current + interimText);
                    }
                };

                recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
                    console.error('Speech recognition error:', event.error);
                };

                recognitionRef.current.onend = () => {
                    if (isListening && !isPlayingAudio) {
                        try {
                            recognitionRef.current?.start();
                        } catch (e) {
                            console.log('Recognition restart prevented');
                        }
                    }
                };
            }
        }

        return () => {
            stopListening();
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, []);

    const resetSmartSilenceTimer = (): void => {
        if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
        }

        silenceTimeoutRef.current = setTimeout(() => {
            const timeSinceLastSpeech = Date.now() - lastSpeechTimeRef.current;
            const hasEnoughContent = speechBufferRef.current.trim().split(' ').length >= 2;

            if (timeSinceLastSpeech >= 2500 && hasEnoughContent) {
                handleAutoSubmit();
            }
        }, 3000);
    };

    const initAudioAnalysis = async (): Promise<void> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            micStreamRef.current = stream;
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createAnalyser();
            const source = audioContextRef.current.createMediaStreamSource(stream);

            analyserRef.current.fftSize = 256;
            source.connect(analyserRef.current);

            analyzeAudio();
        } catch (error) {
            console.error('Audio analysis error:', error);
        }
    };

    const analyzeAudio = (): void => {
        if (!analyserRef.current || !isListening) return;

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

        const analyze = (): void => {
            if (!isListening) {
                setVoiceActivity(0);
                return;
            }

            analyserRef.current!.getByteFrequencyData(dataArray);

            const voiceRange = dataArray.slice(10, 30);
            const voiceAverage = voiceRange.reduce((a, b) => a + b) / voiceRange.length;
            const normalizedVoice = Math.min(100, (voiceAverage / 128) * 100);

            setVoiceActivity(normalizedVoice);

            animationFrameRef.current = requestAnimationFrame(analyze);
        };

        analyze();
    };

    const startListening = async (): Promise<void> => {
        if (recognitionRef.current && !isPlayingAudio) {
            try {
                await initAudioAnalysis();
                recognitionRef.current.start();
                setIsListening(true);
                setCurrentTranscript('');
                setLiveTranscript('');
                speechBufferRef.current = '';
                lastSpeechTimeRef.current = Date.now();

                // Socket event yuborish
                if (socketRef.current) {
                    socketRef.current.emit('user_speaking', {
                        kioskId,
                        isListening: true,
                    });
                }
            } catch (error) {
                console.error('Error starting recognition:', error);
            }
        }
    };

    const stopListening = (): void => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }

        if (micStreamRef.current) {
            micStreamRef.current.getTracks().forEach(track => track.stop());
        }

        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        if (silenceTimeoutRef.current) {
            clearTimeout(silenceTimeoutRef.current);
        }

        setIsListening(false);
        setVoiceActivity(0);

        // Socket event yuborish
        if (socketRef.current) {
            socketRef.current.emit('user_speaking', {
                kioskId,
                isListening: false,
            });
        }
    };

    const toggleListening = (): void => {
        if (isPlayingAudio) return;

        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    const typeMessage = async (text: string, messageId: number): Promise<void> => {
        const words = text.split(' ');
        let currentText = '';

        for (let i = 0; i < words.length; i++) {
            currentText += (i > 0 ? ' ' : '') + words[i];

            setMessages(prev => prev.map(msg =>
                msg.id === messageId
                    ? { ...msg, text: currentText, isTyping: true }
                    : msg
            ));

            await new Promise(resolve => setTimeout(resolve, 50));
        }

        setMessages(prev => prev.map(msg =>
            msg.id === messageId
                ? { ...msg, isTyping: false }
                : msg
        ));
    };

    const playAudioResponse = async (audioBlob: Blob, text: string): Promise<void> => {
        return new Promise((resolve, reject) => {
            const audioUrl = URL.createObjectURL(audioBlob);
            const audio = new Audio(audioUrl);
            audioRef.current = audio;
            audio.playbackRate = 1.30;
            setIsPlayingAudio(true);
            stopListening();

            // Socket event: Audio boshlandi
            if (socketRef.current) {
                socketRef.current.emit('audio_start', {
                    kioskId,
                    text,
                });
            }

            audio.onended = () => {
                setIsPlayingAudio(false);
                URL.revokeObjectURL(audioUrl);

                // Socket event: Audio tugadi
                if (socketRef.current) {
                    socketRef.current.emit('audio_end', {
                        kioskId,
                    });
                }

                resolve();
            };

            audio.onerror = (error) => {
                setIsPlayingAudio(false);
                URL.revokeObjectURL(audioUrl);

                if (socketRef.current) {
                    socketRef.current.emit('audio_end', {
                        kioskId,
                    });
                }

                reject(error);
            };

            audio.play().catch(reject);
        });
    };

    const handleAutoSubmit = async (): Promise<void> => {
        const text = speechBufferRef.current.trim();
        if (!text) return;

        stopListening();

        const userMessage: Message = {
            id: Date.now(),
            type: 'user',
            text: text,
            timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })
        };

        setMessages(prev => [...prev, userMessage]);

        const newHistory = [
            ...conversationHistory,
            { role: 'user', content: text }
        ];
        setConversationHistory(newHistory);

        setCurrentTranscript('');
        setLiveTranscript('');
        speechBufferRef.current = '';
        setIsProcessing(true);

        try {
            const response = await axiosClient.post('/ai/ask', {
                question: text,
                context: newHistory.slice(-6)
            });

            if (response.data.success) {
                const answerText = response.data.answer;
                const botMessageId = Date.now() + 1;

                setConversationHistory(prev => [
                    ...prev,
                    { role: 'assistant', content: answerText }
                ]);

                if (answerText.length <= MAX_AUDIO_TEXT_LENGTH) {
                    try {
                        const audioResponse = await axiosClient.post('/ai/tts', {
                            text: answerText
                        }, {
                            responseType: 'blob'
                        });

                        const audioBlob = new Blob([audioResponse.data], { type: 'audio/mpeg' });

                        const botMessage: Message = {
                            id: botMessageId,
                            type: 'bot',
                            text: answerText,
                            timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
                            cached: response.data.cached
                        };
                        setMessages(prev => [...prev, botMessage]);

                        await playAudioResponse(audioBlob, answerText);

                    } catch (audioError) {
                        console.error('Audio playback error:', audioError);
                        const botMessage: Message = {
                            id: botMessageId,
                            type: 'bot',
                            text: answerText,
                            timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
                            cached: response.data.cached
                        };
                        setMessages(prev => [...prev, botMessage]);
                    }
                } else {
                    const shortMessage = "Batafsil javobni chatda ko'ring.";

                    try {
                        const audioResponse = await axiosClient.post('/ai/tts', {
                            text: shortMessage
                        }, {
                            responseType: 'blob'
                        });

                        const audioBlob = new Blob([audioResponse.data], { type: 'audio/mpeg' });
                        await playAudioResponse(audioBlob, shortMessage);
                    } catch (audioError) {
                        console.error('Audio error:', audioError);
                    }

                    const botMessage: Message = {
                        id: botMessageId,
                        type: 'bot',
                        text: '',
                        timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' }),
                        cached: response.data.cached,
                        isTyping: true
                    };
                    setMessages(prev => [...prev, botMessage]);

                    await typeMessage(answerText, botMessageId);
                }
            } else {
                throw new Error(response.data.message || 'Javob olishda xatolik');
            }
        } catch (error: any) {
            console.error('AI response error:', error);

            let errorText = "Kechirasiz, xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.";

            if (error.response?.status === 400) {
                errorText = error.response.data.message || "So'rov noto'g'ri yuborildi.";
            } else if (error.response?.status === 500) {
                errorText = "Server xatosi. Iltimos, keyinroq urinib ko'ring.";
            } else if (error.code === 'ECONNABORTED') {
                errorText = "So'rov vaqti tugadi. Iltimos, qaytadan urinib ko'ring.";
            }

            const errorMessage: Message = {
                id: Date.now() + 1,
                type: 'bot',
                text: errorText,
                timestamp: new Date().toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleRestart = (): void => {
        stopListening();
        if (audioRef.current) {
            audioRef.current.pause();
        }
        setMessages([]);
        setConversationHistory([]);
        setCurrentTranscript('');
        setLiveTranscript('');
        speechBufferRef.current = '';
        setIsProcessing(false);
        setIsPlayingAudio(false);
    };

    const handlePowerOff = (): void => {
        if (confirm("Tizimni o'chirishni xohlaysizmi?")) {
            handleRestart();
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute w-96 h-96 bg-blue-500/10 rounded-full blur-3xl top-20 left-20 animate-pulse" />
                <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl bottom-20 right-20 animate-pulse" />
            </div>

            <div className="relative z-10 h-screen flex flex-col">
                <header className="p-4 flex items-center justify-between border-b border-white/10 bg-black/20 backdrop-blur-xl">
                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                            <Bot className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white">AI DSBA Assistant</h1>
                            <p className="text-xs text-slate-400">
                                {isPlayingAudio ? '🔊 Audio chiqmoqda...' : 'Real-time ovozli yordamchi'}
                                {socketConnected && ' • 🟢 Connected'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3">
                        <div className="text-xs text-slate-400 bg-black/30 px-3 py-2 rounded-lg">
                            Kiosk: {kioskId}
                        </div>
                        <button
                            onClick={handleRestart}
                            className="w-10 h-10 bg-yellow-600/20 hover:bg-yellow-600/30 border border-yellow-500/30 rounded-lg flex items-center justify-center transition-all"
                            title="Qayta boshlash"
                        >
                            <RotateCcw className="w-5 h-5 text-yellow-400" />
                        </button>
                        <button
                            onClick={handlePowerOff}
                            className="w-10 h-10 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 rounded-lg flex items-center justify-center transition-all"
                            title="O'chirish"
                        >
                            <Power className="w-5 h-5 text-red-400" />
                        </button>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 && !liveTranscript && (
                        <div className="h-full flex items-center justify-center">
                            <div className="text-center max-w-3xl px-6">
                                <div className='flex justify-center pb-3'>
                                    <Image src="/logo/logo-tashkilot.png" alt="AI Assistant" width={200} height={200} />
                                </div>
                                <h3 className="text-3xl font-bold text-white mb-3">Sun'iy intellekt yordamchisi</h3>
                                <p className="text-lg text-slate-300 mb-8">Mikrofon tugmasini bosing va savolingizni bering</p>
                                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 mb-4">
                                    <p className="text-sm text-slate-300 leading-relaxed">
                                        O'zbekiston Respublikasi Prezidenti huzuridagi<br />
                                        Davlat siyosati va boshqaruvi akademiyasi<br />
                                        Davlat boshqaruvida raqamli va sun'iy intellekt<br />
                                        texnologiyalari ta'lim markazi tomonidan ishlab chiqilgan
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`flex items-start space-x-3 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${message.type === 'user'
                                    ? 'bg-gradient-to-br from-green-500 to-emerald-600'
                                    : 'bg-gradient-to-br from-blue-500 to-purple-600'
                                    }`}>
                                    {message.type === 'user' ? (
                                        <User className="w-5 h-5 text-white" />
                                    ) : (
                                        <Bot className="w-5 h-5 text-white" />
                                    )}
                                </div>

                                <div className="flex-1">
                                    <div className={`p-4 rounded-2xl ${message.type === 'user'
                                        ? 'bg-gradient-to-br from-green-600/30 to-emerald-600/30 border border-green-500/30'
                                        : 'bg-gradient-to-br from-blue-600/30 to-purple-600/30 border border-blue-500/30'
                                        } backdrop-blur-xl`}>
                                        <div className="text-white leading-relaxed prose prose-invert max-w-none">
                                            <ReactMarkdown
                                                remarkPlugins={[remarkGfm]}
                                                components={{
                                                    ul: ({ children }) => <ul className="list-disc pl-5 space-y-1">{children}</ul>,
                                                    ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1">{children}</ol>,
                                                    li: ({ children }) => <li className="marker:text-slate-400">{children}</li>,
                                                    strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                                                    a: ({ href, children }) => (
                                                        <a href={href} target="_blank" rel="noreferrer" className="text-blue-300 underline">
                                                            {children}
                                                        </a>
                                                    ),
                                                }}
                                            >
                                                {message.text}
                                            </ReactMarkdown>
                                            {message.isTyping && (
                                                <span className="inline-block w-1 h-4 bg-white ml-1 animate-pulse" />
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-1 px-2">
                                        <p className="text-xs text-slate-500">{message.timestamp}</p>
                                        {message.cached && (
                                            <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                                                ⚡ Keshdan
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {liveTranscript && isListening && !isPlayingAudio && (
                        <div className="flex justify-end">
                            <div className="flex items-start space-x-3 max-w-[80%] flex-row-reverse space-x-reverse">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-green-500 to-emerald-600 animate-pulse">
                                    <Mic className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1">
                                    <div className="p-4 rounded-2xl bg-gradient-to-br from-green-600/40 to-emerald-600/40 border-2 border-green-500/50 backdrop-blur-xl animate-pulse">
                                        <p className="text-white leading-relaxed">{liveTranscript}</p>
                                    </div>
                                    <p className="text-xs text-green-400 mt-1 px-2 flex items-center">
                                        <span className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                                        Jonli yozilmoqda...
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {isProcessing && (
                        <div className="flex justify-start">
                            <div className="flex items-start space-x-3">
                                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 animate-pulse">
                                    <Bot className="w-5 h-5 text-white" />
                                </div>
                                <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-600/30 to-purple-600/30 border border-blue-500/30 backdrop-blur-xl">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                        <span className="text-blue-300 ml-2">Javob tayyorlanmoqda...</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={chatEndRef} />
                </div>

                <div className="p-6 border-t border-white/10 bg-black/20 backdrop-blur-xl">
                    <div className="flex justify-center">
                        <div className="relative">
                            {isListening && voiceActivity > 20 && !isPlayingAudio && (
                                <>
                                    <div
                                        className="absolute inset-0 -m-4 bg-green-500/30 rounded-full"
                                        style={{
                                            animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite',
                                            opacity: Math.min(0.8, voiceActivity / 100)
                                        }}
                                    />
                                    <div
                                        className="absolute inset-0 -m-8 bg-green-500/20 rounded-full"
                                        style={{
                                            animation: 'ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite',
                                            opacity: Math.min(0.6, voiceActivity / 150)
                                        }}
                                    />
                                    <div
                                        className="absolute inset-0 -m-12 bg-green-500/10 rounded-full"
                                        style={{
                                            animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
                                            opacity: Math.min(0.4, voiceActivity / 200)
                                        }}
                                    />
                                </>
                            )}

                            {isPlayingAudio && (
                                <div className="absolute inset-0 -m-8 bg-purple-500/30 rounded-full animate-pulse" />
                            )}

                            <button
                                onClick={toggleListening}
                                disabled={isProcessing || isPlayingAudio}
                                className={`
                                    relative w-20 h-20 rounded-full flex items-center justify-center
                                    transition-all duration-300 shadow-2xl
                                    ${isListening && !isPlayingAudio
                                        ? 'bg-gradient-to-br from-green-500 to-emerald-600 scale-110'
                                        : isPlayingAudio
                                            ? 'bg-gradient-to-br from-purple-500 to-pink-600 scale-105'
                                            : 'bg-gradient-to-br from-blue-600 to-purple-600 hover:scale-105'
                                    }
                                    ${(isProcessing || isPlayingAudio) ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                                style={{
                                    boxShadow: isListening && voiceActivity > 20
                                        ? `0 0 ${20 + voiceActivity / 2}px rgba(34, 197, 94, ${voiceActivity / 100})`
                                        : '0 10px 30px rgba(0, 0, 0, 0.5)'
                                }}
                            >
                                <div className="absolute inset-2 rounded-full bg-white/10 flex items-center justify-center">
                                    {isPlayingAudio ? (
                                        <Volume2 className="w-8 h-8 text-white animate-pulse" />
                                    ) : isListening ? (
                                        <Mic className="w-8 h-8 text-white" />
                                    ) : (
                                        <MicOff className="w-8 h-8 text-white" />
                                    )}
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfessionalVoiceChat;