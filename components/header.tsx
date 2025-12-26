'use client';
import { useState } from "react";
import { Bell, Search, Menu } from "lucide-react";
import UserSwitcher from "./user-switcher";
import { useUI } from "./ui-context";

export const Header = () => {
    const { toggleSidebar } = useUI();
    const [searchFocused, setSearchFocused] = useState<boolean>(false);

    return (
        <header className="h-20 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-30">
            <div className="h-full flex items-center justify-between px-4 lg:px-8">

                {/* LEFT */}
                <div className="flex items-center space-x-4">
                    <button
                        onClick={toggleSidebar}
                        className="lg:hidden p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white"
                    >
                        <Menu className="w-6 h-6" />
                    </button>

                    <div
                        className={`
                            relative transition-all duration-300
                            ${searchFocused ? "w-64 md:w-96" : "w-48 md:w-80"}
                        `}
                    >
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            placeholder="Qidirish..."
                            onFocus={() => setSearchFocused(true)}
                            onBlur={() => setSearchFocused(false)}
                            className="
                                w-full pl-11 pr-4 py-2.5
                                bg-white/5 border border-white/10
                                rounded-xl text-white placeholder-slate-400
                                focus:outline-none focus:border-blue-500/50
                            "
                        />
                    </div>
                </div>

                {/* RIGHT */}
                <div className="flex items-center space-x-3">
                    <button className="relative p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white">
                        <Bell className="w-6 h-6" />
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                    </button>
                    <UserSwitcher />
                </div>
            </div>
        </header>
    );
};
