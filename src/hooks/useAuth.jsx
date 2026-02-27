import { createContext, useContext } from 'react';
import { useLocalStorage } from './useLocalStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useLocalStorage('dashboard_auth', null);

    const login = (username, _password) => {
        const userData = {
            username,
            isAuthenticated: true,
            loginTime: new Date().toISOString(),
        };
        setUser(userData);
        return true;
    };

    const logout = () => {
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
