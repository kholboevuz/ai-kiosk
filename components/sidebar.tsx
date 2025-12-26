'use client';

import {
    X,
    LayoutDashboard,
    Users,
    MessageSquare,
    BarChart3,
    FileText,
    Settings,
    Sparkles,
    MonitorCheck
} from "lucide-react";
import { useUI } from "./ui-context";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

type MenuItem = {
    id: string;
    label: string;
    icon: React.ReactNode;
    link: string;
    badge?: string;
};

export const Sidebar = () => {
    const { sidebarOpen, closeSidebar } = useUI();
    const pathname = usePathname();

    const menuItems: MenuItem[] = [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: <LayoutDashboard className="w-5 h-5" />,
            link: "/admin/dashboard",
        },
        {
            id: "users",
            label: "Kiosklar",
            icon: <MonitorCheck className="w-5 h-5" />,
            link: "/admin/dashboard/kiosk",
        },
        {
            id: "analytics",
            label: "Analitika",
            icon: <BarChart3 className="w-5 h-5" />,
            link: "/admin/dashboard/analytics",
        },
        {
            id: "content",
            label: "Model Training",
            icon: <FileText className="w-5 h-5" />,
            link: "/admin/dashboard/payload",
        },
        {
            id: "settings",
            label: "Sozlamalar",
            icon: <Settings className="w-5 h-5" />,
            link: "/admin/dashboard/settings",
        },
    ];

    return (
        <>
            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div
                    onClick={closeSidebar}
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`
                    fixed top-0 left-0 h-full w-72 z-50
                    bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950
                    border-r border-white/10
                    transition-transform duration-300
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
                    lg:translate-x-0
                `}
            >
                {/* HEADER */}
                <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
                    <Image
                        src="/logo/logo-white.png"
                        alt="Logo"
                        width={160}
                        height={40}
                        priority
                    />

                    <button
                        onClick={closeSidebar}
                        className="lg:hidden text-slate-400 hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* MENU */}
                <nav className="p-4 space-y-2 overflow-y-auto h-[calc(100vh-5rem)]">
                    {menuItems.map((item) => {
                        const isActive =
                            item.link === "/admin/dashboard"
                                ? pathname === item.link
                                : pathname?.startsWith(item.link) ?? false;

                        return (
                            <Link
                                key={item.id}
                                href={item.link}
                                onClick={closeSidebar}
                                className={`
                w-full flex items-center justify-between
                px-4 py-3 rounded-xl
                transition-all duration-200
                group
                ${isActive
                                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/30"
                                        : "text-slate-400 hover:text-white hover:bg-white/5"
                                    }
            `}
                            >
                                <div className="flex items-center space-x-3">
                                    {item.icon}
                                    <span className="font-medium">{item.label}</span>
                                </div>

                                {item.badge && (
                                    <span
                                        className={`
                        px-2 py-0.5 text-xs rounded-full font-semibold
                        ${isActive
                                                ? "bg-white/20 text-white"
                                                : "bg-blue-500/20 text-blue-400"
                                            }
                    `}
                                    >
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}


                    {/* HELP / CTA */}
                    <div className="mt-8 p-4 rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-purple-600/20">
                        <div className="flex items-center space-x-2 mb-2">
                            <Sparkles className="w-5 h-5 text-blue-400" />
                            <h3 className="text-white font-semibold">
                                Yordam kerakmi?
                            </h3>
                        </div>
                        <p className="text-sm text-slate-300 mb-3">
                            Qo‘llanma va video darsliklar bilan tanishing
                        </p>
                        <Link
                            href="/help"
                            onClick={closeSidebar}
                            className="block text-center py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
                        >
                            Qo‘llanmani ko‘rish
                        </Link>
                    </div>
                </nav>
            </aside>
        </>
    );
};
