// src/hooks/useAuth.js
import { useState, useEffect } from 'react';
import api from '../api';

export function useAuth() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // TODO: Implement a proper /api/me/ endpoint on backend to fetch user details
        // For now, we rely on Django session auth. If request fails 403/401, we are not logged in.
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            // We can try to fetch wallets. If it fails, we aren't auth'd.
            await api.get('wallets/');
            setUser({ username: 'Authenticated User' }); // Placeholder
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    return { user, loading };
}
