'use client';
import React, { useState, useEffect, Suspense } from 'react';
import { Monitor, Smartphone, ChevronRight, Sparkles, Zap, Eye, Shield } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

const DeviceSelectionContent = () => {
    const [scrollY, setScrollY] = useState(0);
    const [hoveredCard, setHoveredCard] = useState<string | null>(null);
    const searchParams = useSearchParams();
    const id = searchParams?.get('id') as string;

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const devices = [
        {
            id: `kiosk/${id}`,
            title: 'Kiosk Rejimi',
            subtitle: 'Katta ekranlar uchun',
            description: 'Axborot displeyi va sensorli boshqaruv paneli ',
            icon: <Monitor className="w-16 h-16" />,
            gradient: 'from-blue-600 to-cyan-600',
            features: [
                'Katta ekran interfeysi',
                'AI Avatar bilan vizual muloqot',
                'Ovozli va sensorli boshqaruv',
            ],
            stats: [
                { label: 'Ekran', value: '32"+"' },
                { label: 'Rezolitsiya', value: '4K UHD' },
                { label: 'Sensorli', value: 'Ha' }
            ]
        },
        {
            id: `touch/${id}`,
            title: 'Touch Screen',
            subtitle: 'Mobil qurilmalar uchun',
            description: 'Smartfon va planshetlar uchun optimallashtirilgan interfeys',
            icon: <Smartphone className="w-16 h-16" />,
            gradient: 'from-purple-600 to-pink-600',
            features: [
                'Mobil-friendly dizayn',
                'Ovozli komanda',
                'Qulay navigatsiya'
            ],
            stats: [
                { label: 'Ekran', value: '5"-13"' },
                { label: 'Rejim', value: 'Portrait' },
                { label: 'Touch', value: 'Multi' }
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-hidden">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute w-[600px] h-[600px] bg-blue-500/20 rounded-full blur-3xl"
                    style={{
                        top: '20%',
                        left: '10%',
                        transform: `translate(${scrollY * 0.1}px, ${scrollY * 0.15}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
                <div
                    className="absolute w-[600px] h-[600px] bg-purple-500/20 rounded-full blur-3xl"
                    style={{
                        bottom: '20%',
                        right: '10%',
                        transform: `translate(${-scrollY * 0.12}px, ${-scrollY * 0.1}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
                <div
                    className="absolute w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-3xl"
                    style={{
                        top: '50%',
                        left: '50%',
                        transform: `translate(-50%, -50%) translate(${scrollY * 0.08}px, ${-scrollY * 0.08}px)`,
                        transition: 'transform 0.1s ease-out'
                    }}
                />
            </div>

            {/* Content */}
            <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
                {/* Title Section */}
                <div className="text-center mb-12 space-y-4 max-w-3xl">
                    <h2 className="text-5xl md:text-6xl font-bold leading-tight">
                        <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                            Qurilma Turini
                        </span>
                        <br />
                        <span className="text-white">Tanlang</span>
                    </h2>
                </div>

                {/* Device Cards */}
                <div className="grid md:grid-cols-2 gap-8 max-w-6xl w-full mb-12">
                    {devices.map((device, index) => (
                        <div
                            key={device.id}
                            onMouseEnter={() => setHoveredCard(device.id)}
                            onMouseLeave={() => setHoveredCard(null)}
                            className="group relative"
                        >
                            {/* Glow Effect */}
                            <div className={`
                absolute -inset-1 bg-gradient-to-r ${device.gradient} rounded-3xl blur-2xl opacity-0 
                group-hover:opacity-50 transition-all duration-500
              `} />

                            {/* Card */}
                            <div className={`
                relative p-8 bg-slate-900/80 backdrop-blur-xl border border-white/10 rounded-3xl
                transition-all duration-500 cursor-pointer
                ${hoveredCard === device.id ? 'scale-105 border-white/30' : 'scale-100'}
              `}>
                                {/* Icon */}
                                <div className={`
                  w-24 h-24 bg-gradient-to-br ${device.gradient} rounded-2xl 
                  flex items-center justify-center mb-6 shadow-2xl
                  transition-transform duration-500
                  ${hoveredCard === device.id ? 'scale-110 rotate-3' : 'scale-100'}
                `}>
                                    {device.icon}
                                </div>

                                {/* Title */}
                                <h3 className="text-3xl font-bold mb-2">{device.title}</h3>
                                <p className="text-blue-400 font-medium mb-4">{device.subtitle}</p>
                                <p className="text-slate-300 mb-6 leading-relaxed">{device.description}</p>

                                {/* Stats */}
                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {device.stats.map((stat, idx) => (
                                        <div key={idx} className="p-3 bg-white/5 rounded-xl text-center">
                                            <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
                                            <p className="text-sm font-bold text-white">{stat.value}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Features */}
                                <div className="space-y-3 mb-6">
                                    {device.features.map((feature, idx) => (
                                        <div key={idx} className="flex items-center space-x-3 text-slate-300">
                                            <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${device.gradient} flex items-center justify-center flex-shrink-0`}>
                                                <Zap className="w-3 h-3" />
                                            </div>
                                            <span className="text-sm">{feature}</span>
                                        </div>
                                    ))}
                                </div>

                                {/* Button */}
                                <Link href={`/room/${device.id}`} passHref>
                                    <button className={`
                  w-full py-4 bg-gradient-to-r ${device.gradient} rounded-xl font-bold text-lg
                  flex items-center justify-center space-x-2 group/btn
                  hover:shadow-2xl transition-all duration-300
                  ${hoveredCard === device.id ? 'shadow-2xl' : ''}
                `}>
                                        <span>Tanlash</span>
                                        <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

const DeviceSelectionPage = () => {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center">
                <div className="text-white text-xl">Yuklanmoqda...</div>
            </div>
        }>
            <DeviceSelectionContent />
        </Suspense>
    );
};

export default DeviceSelectionPage;