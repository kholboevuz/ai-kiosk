import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { UIProvider } from "@/components/ui-context";
import { ReactNode } from "react";

export default function DashboardLayout({ children }: { children: ReactNode }) {
    return (
        <UIProvider>
            <div className="flex ">
                <Sidebar />

                <div className="flex-1 lg:ml-72">
                    <Header />
                    <main className="p-6" >{children}</main>
                </div>
            </div>
        </UIProvider>
    );
}
