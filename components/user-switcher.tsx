'use client';
import {
    Settings,
    ChevronDown,
    LogOut,
    User,
    CreditCard,
    HelpCircle,
    Moon,
    Sun,
} from 'lucide-react';

import { useState } from "react";

const UserSwitcher = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(true);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-colors"
            >
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <User className="w-5 h-5 text-white" />
                </div>
                <div className="hidden md:block text-left">
                    <p className="text-sm font-semibold text-white">Abdullayev Ali</p>
                    <p className="text-xs text-slate-400">Administrator</p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-30"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-white/10 rounded-xl shadow-2xl z-40 overflow-hidden">
                        {/* User Info */}
                        <div className="p-4 border-b border-white/10 bg-gradient-to-br from-blue-600/10 to-purple-600/10">
                            <div className="flex items-center space-x-3 mb-3">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                                    <User className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="font-semibold text-white">Abdullayev Ali</p>
                                    <p className="text-sm text-slate-400">admin@aitizim.uz</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-full">Admin</span>
                                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full">Aktiv</span>
                            </div>
                        </div>

                        {/* Menu Items */}
                        <div className="p-2">
                            <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-300 hover:text-white transition-colors">
                                <User className="w-4 h-4" />
                                <span className="text-sm">Profil</span>
                            </button>
                            <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-300 hover:text-white transition-colors">
                                <CreditCard className="w-4 h-4" />
                                <span className="text-sm">Billing</span>
                            </button>
                            <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-300 hover:text-white transition-colors">
                                <Settings className="w-4 h-4" />
                                <span className="text-sm">Sozlamalar</span>
                            </button>

                            {/* Dark Mode Toggle */}
                            <div className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5">
                                <div className="flex items-center space-x-3">
                                    {darkMode ? <Moon className="w-4 h-4 text-slate-300" /> : <Sun className="w-4 h-4 text-slate-300" />}
                                    <span className="text-sm text-slate-300">Tungi rejim</span>
                                </div>
                                <button
                                    onClick={() => setDarkMode(!darkMode)}
                                    className={`w-11 h-6 rounded-full transition-colors ${darkMode ? 'bg-blue-600' : 'bg-slate-600'}`}
                                >
                                    <div className={`w-5 h-5 bg-white rounded-full shadow-lg transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                </button>
                            </div>

                            <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-white/5 text-slate-300 hover:text-white transition-colors">
                                <HelpCircle className="w-4 h-4" />
                                <span className="text-sm">Yordam</span>
                            </button>
                        </div>

                        {/* Logout */}
                        <div className="p-2 border-t border-white/10">
                            <button className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-colors">
                                <LogOut className="w-4 h-4" />
                                <span className="text-sm font-medium">Chiqish</span>
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default UserSwitcher;