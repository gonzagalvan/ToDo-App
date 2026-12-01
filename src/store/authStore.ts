import { create } from 'zustand';
import { User } from '../types/user';
import { authService } from '../services/authService';
import { useTaskStore } from './taskStore';

interface AuthState {
    user: User | null;
    /** true mientras se restaura la sesión guardada al iniciar la app */
    loading: boolean;
    restoreSession: () => Promise<void>;
    login: (user: User) => Promise<void>;
    logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>(set => ({
    user: null,
    loading: true,

    restoreSession: async () => {
        try {
            const user = await authService.getSessionUser();
            set({ user, loading: false });
        } catch {
            set({ user: null, loading: false });
        }
    },

    login: async user => {
        await authService.saveSession(user.id);
        set({ user });
    },

    logout: async () => {
        // Los recordatorios de este usuario no deben sonar en otra sesión.
        try {
            await useTaskStore.getState().cancelAllReminders();
        } catch {
            // Si falla la cancelación igual se cierra la sesión.
        }

        useTaskStore.getState().reset();
        await authService.clearSession();
        set({ user: null });
    },
}));
