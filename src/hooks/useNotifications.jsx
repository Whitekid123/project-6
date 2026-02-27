import { createContext, useContext, useState, useCallback } from "react";

const NotificationContext = createContext({
    notifications: [],
    unreadCount: 0,
    addNotification: () => { },
    markAllAsRead: () => { },
    dismissNotification: () => { },
});

export function NotificationProvider({ children }) {
    const [notifications, setNotifications] = useState([
        {
            id: "init-1",
            title: "Welcome to TaskFlow!",
            message: "We've added some sample projects to get you started.",
            createdAt: new Date().toISOString(),
            read: false,
        },
    ]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const addNotification = useCallback((title, message) => {
        setNotifications((prev) => [
            {
                id: `notif-${Date.now()}`,
                title,
                message,
                createdAt: new Date().toISOString(),
                read: false,
            },
            ...prev,
        ]);
    }, []);

    const markAllAsRead = useCallback(() => {
        setNotifications((prev) =>
            prev.map((n) => ({ ...n, read: true }))
        );
    }, []);

    const dismissNotification = useCallback((id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, []);

    return (
        <NotificationContext.Provider
            value={{
                notifications,
                unreadCount,
                addNotification,
                markAllAsRead,
                dismissNotification,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotifications() {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotifications must be used within a NotificationProvider");
    }
    return context;
}
