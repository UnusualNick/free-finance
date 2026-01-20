import { useState, useEffect } from 'react';
import api from '../api';

interface User {
    username: string;
    email: string;
}

export function useAuth() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const response = await api.get('auth/user/');
            setUser(response.data);
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };
    
    const login = async (data: any) => {
        await api.post('auth/login/', data);
        await checkAuth();
    }
    
    const logout = async () => {
        await api.post('auth/logout/');
        setUser(null);
    }

    return { user, loading, login, logout, checkAuth };
}
