import React, {useEffect, useState} from "react";
import {User} from "../types/User";
import {AppPreferencesConfig} from "../services/PreferencesConfig";
import {AuthContext} from "../context/AuthContext";
import {isTokenExpired} from "../utils/tokenUtils";
import {offlineQueue} from "../services/OfflineQueue";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            try {
                const storedToken = await AppPreferencesConfig.get<string>('tokenIonic');
                const storedUser = await AppPreferencesConfig.get<User>('userIonic');

                if (storedToken && storedUser) {
                    if (isTokenExpired(storedToken)) {
                        console.log('[Auth]: Token expired, clearing stored credentials');
                        await AppPreferencesConfig.remove('tokenIonic');
                        await AppPreferencesConfig.remove('userIonic');
                        await offlineQueue.clear();
                        setToken(null);
                        setUser(null);
                    } else {
                        setToken(storedToken);
                        setUser(storedUser);
                        console.log('[Auth]: User restored from storage');
                    }
                } else {
                    console.log('[Auth]: No stored credentials found');
                }
            } catch (error) {
                console.error('[Auth]: Error loading stored credentials', error);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const login = async (email: string, password: string) => {

        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({email, password})
        });

        if (!response.ok) {
            throw new Error(`Login failed: ${response.statusText}`);
        }

        const data = await response.json();

        if (!data.token || !data.user) {
            throw new Error('Invalid response from server');
        }

        try {
            setToken(data.token);
            setUser(data.user);

            await AppPreferencesConfig.set("tokenIonic", data.token);
            await AppPreferencesConfig.set("userIonic", data.user);

            console.log('[Auth]: Login successful, credentials saved');

        } catch (err) {
            console.error("[Auth]: Login failed", err);
            throw err;
        }
    }

    const logout = async () => {
        try {
            setUser(null);
            setToken(null);
            await AppPreferencesConfig.remove('tokenIonic');
            await AppPreferencesConfig.remove('userIonic');
            await offlineQueue.clear();
            console.log('[Auth]: Logout successful, credentials and offline queue cleared');
        } catch (error) {
            console.error('[Auth]: Error during logout', error);
            throw error;
        }
    };

    const isAuthenticated = async () => {
        const storedToken = await AppPreferencesConfig.get('tokenIonic');
        return !!storedToken;
    }

    return (
        <AuthContext.Provider value={{user, token, login, logout, isAuthenticated, loading}}>
            {!loading && children}
        </AuthContext.Provider>
    )

}