'use client';
import {
    createContext,
    useContext,
    useState,
    ReactNode,
} from "react";

type UIContextType = {
    sidebarOpen: boolean;
    toggleSidebar: () => void;
    closeSidebar: () => void;
};

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
    const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

    const toggleSidebar = () => setSidebarOpen(prev => !prev);
    const closeSidebar = () => setSidebarOpen(false);

    return (
        <UIContext.Provider value={{ sidebarOpen, toggleSidebar, closeSidebar }}>
            {children}
        </UIContext.Provider>
    );
};

export const useUI = (): UIContextType => {
    const context = useContext(UIContext);
    if (!context) {
        throw new Error("useUI must be used inside UIProvider");
    }
    return context;
};
