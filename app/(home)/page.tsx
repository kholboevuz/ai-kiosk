'use client';
import React, { useState, useEffect } from 'react';
import { Bot, Mic, Eye, Zap, Shield, Globe, MessageSquare, Sparkles, ChevronRight, Menu, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

const LandingPage = () => {
    const [scrollY, setScrollY] = useState(0);


    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const features = [
        {
            icon: <Bot className="w-8 h-8" />,
            title: "Sun'iy Intellekt",
            description: "Ilg'or AI texnologiyalari asosida real vaqtda javob berish"
        },
        {
            icon: <Mic className="w-8 h-8" />,
            title: "Ovozli Muloqot",
            description: "STT va TTS texnologiyalari orqali tabiiy muloqot"
        },
        {
            icon: <Eye className="w-8 h-8" />,
            title: "Vizual Avatar",
            description: "Interaktiv AI avatar orqali vizual axborot taqdimoti"
        },
        {
            icon: <Zap className="w-8 h-8" />,
            title: "Tezkor Javob",
            description: "Real vaqt rejimida savollarni qayta ishlash va javob berish"
        },
        {
            icon: <Shield className="w-8 h-8" />,
            title: "Xavfsizlik",
            description: "Tasdiqlangan ma'lumotlar bazasi asosida ishonchli javoblar"
        },
        {
            icon: <Globe className="w-8 h-8" />,
            title: "Ko'p Tillilik",
            description: "Bir nechta tillarda xizmat ko'rsatish imkoniyati"
        }
    ];

    const stats = [
        { value: "24/7", label: "Uzluksiz Xizmat" },
        { value: "100%", label: "Aniqlik" },
        { value: "<2s", label: "Javob Vaqti" },
        { value: "∞", label: "Masshtablanish" }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"
                    style={{
                        top: '10%',
                        left: '10%',
                        transform: `translate(${scrollY * 0.1}px, ${scrollY * 0.15}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
                <div
                    className="absolute w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
                    style={{
                        bottom: '10%',
                        right: '10%',
                        transform: `translate(${-scrollY * 0.12}px, ${-scrollY * 0.1}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
                <div
                    className="absolute w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: `translate(${scrollY * 0.08}px, ${-scrollY * 0.08}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
            </div>

            {/* Navigation */}
            <nav className="relative z-50 border-b border-white/10 backdrop-blur-xl bg-slate-950/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center space-x-3">
                            <Image src="/logo/logo-white.png" alt="Logo" width={180} height={180} />
                        </div>

                        <div className=" md:flex items-center space-x-8">
                            <Link href='/auth/login'>
                                <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300">
                                    Boshlash
                                </button>
                            </Link>
                        </div>


                    </div>
                </div>


            </nav>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center space-y-8">
                        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 text-blue-400" />
                            <span className="text-sm text-blue-300">Kelajak texnologiyasi bugun</span>
                        </div>

                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
                            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                                Sun'iy Intellektga
                            </span>
                            <br />
                            <span className="text-white">Asoslangan Tizim</span>
                        </h1>

                        <p className="max-w-3xl mx-auto text-xl text-slate-300 leading-relaxed">
                            Interaktiv ovozli va vizual axborot-maslahat tizimi - zamonaviy raqamli texnologiyalar asosida
                            tezkor, qulay va tushunarli xizmat ko'rsatish platformasi
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href='/auth/login'>
                                <button className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl font-semibold hover:shadow-xl hover:shadow-blue-500/50 transition-all duration-300 flex items-center space-x-2 group">
                                    <span>Sinab Ko'ring</span>
                                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </Link>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="mt-20 grid grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat, index) => (
                            <div
                                key={index}
                                className="p-6 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300 hover:scale-105"
                            >
                                <div className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-2">
                                    {stat.value}
                                </div>
                                <div className="text-slate-400">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="relative py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-16 space-y-4">
                        <h2 className="text-4xl sm:text-5xl font-bold">
                            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                                Asosiy Xususiyatlar
                            </span>
                        </h2>
                        <p className="text-xl text-slate-300 max-w-2xl mx-auto">
                            Zamonaviy texnologiyalar va innovatsion yechimlar bilan jihozlangan
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="group p-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:border-blue-500/50"
                            >
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:shadow-xl group-hover:shadow-blue-500/50 transition-all duration-300">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-slate-300 leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="relative py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <div className="p-8 sm:p-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl">
                        <div className="flex items-center space-x-3 mb-8">
                            <MessageSquare className="w-8 h-8 text-blue-400" />
                            <h2 className="text-3xl sm:text-4xl font-bold">Tizim Haqida</h2>
                        </div>

                        <div className="space-y-6 text-lg text-slate-300 leading-relaxed">
                            <p>
                                Sun'iy intellektga asoslangan interaktiv ovozli va vizual axborot-maslahat tizimi
                                foydalanuvchilarga axborotlarni zamonaviy raqamli texnologiyalar asosida tezkor,
                                qulay va tushunarli shaklda taqdim etishga mo'ljallangan innovatsion platforma hisoblanadi.
                            </p>

                            <p>
                                Tizim foydalanuvchilar bilan ovozli, matnli va vizual (AI avatar) muloqot qilish
                                imkonini berib, an'anaviy axborot taqdim etish usullarini avtomatlashtirilgan va
                                interaktiv formatga o'tkazadi.
                            </p>

                            <p>
                                Mazkur tizim tarkibida axborot displeyi (AI avatar ekrani) va sensorli boshqaruv
                                paneli mavjud bo'lib, ular o'zaro integratsiyalashgan holda yagona platforma sifatida ishlaydi.
                            </p>

                            <div className="mt-8 p-6 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-2xl">
                                <h3 className="text-xl font-bold mb-3 text-blue-300">Texnologiyalar</h3>
                                <ul className="space-y-2 text-slate-200">
                                    <li>✓ Nutqni matnga aylantirish (STT)</li>
                                    <li>✓ Matnni nutqqa aylantirish (TTS)</li>
                                    <li>✓ Real vaqt rejimida qayta ishlash</li>
                                    <li>✓ Modul arxitektura</li>
                                    <li>✓ Administrator paneli</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative py-20 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    <div className="p-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl text-center space-y-6 shadow-2xl shadow-blue-500/50">
                        <h2 className="text-4xl sm:text-5xl font-bold">
                            Kelajakni Bugun Boshlang
                        </h2>
                        <p className="text-xl text-blue-100 max-w-2xl mx-auto">
                            Zamonaviy AI texnologiyalari bilan axborot xizmatlaringizni yangi bosqichga olib chiqing
                        </p>
                        <Link href='/auth/login'>
                            <button className="px-10 py-5 bg-white text-blue-600 rounded-xl font-bold text-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                                Hoziroq Boshlash
                            </button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto text-center text-slate-400">
                    <p>© {new Date().getFullYear()} AI Axborot-Maslahat Tizimi. Barcha huquqlar himoyalangan.</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;