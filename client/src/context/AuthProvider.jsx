import { useState, useEffect } from 'react';
import { AuthContext } from './AuthContext';
import {
    login as loginService,
    register as registerService,
    logout as logoutService,
    getCurrentUser,
    getStoredUser
} from '../services/authService';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                const storedUser = getStoredUser();
                if (storedUser) {
                    const data = await getCurrentUser();
                    if (data?.user) {
                        setUser(data.user);
                    } else {
                        logoutService();
                    }
                }
            } catch (error) {
                console.error('Failed to initialize auth:', error);
                logoutService();
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const login = async (credentials) => {
        try {
            const data = await loginService(credentials);
            if (!data || !data.user) {
                throw new Error('Invalid login response from server');
            }
            localStorage.setItem('user', JSON.stringify(data.user));
            setUser(data.user);
            return data;
        } catch (error) {
            console.error("Login failed:", error);
            throw error;
        }
    };

    const register = async (userData) => {
        try {
            const data = await registerService(userData);
            if (!data || !data.user) {
                throw new Error('Invalid registration response from server');
            }
            localStorage.setItem('user', JSON.stringify(data.user));
            setUser(data.user);
            return data;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error;
        }
    };

    const logout = async () => {
        await logoutService();
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        loading
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-canvas">
                <p className="text-sm text-ink-muted">Loading workspace...</p>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};