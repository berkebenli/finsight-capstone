import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../../services/supabase';

type AuthState = {
    session: Session | null;
    loading: boolean;
    initialize: () => Promise<void>;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (email: string, password: string, fullName?: string) => Promise<void>;
    signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
    session: null,
    loading: true,

    initialize: async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            set({ session, loading: false });

            supabase.auth.onAuthStateChange((_event, session) => {
                set({ session });
            });
        } catch (e) {
            console.error('Auth initialization error:', e);
            set({ loading: false });
        }
    },

    signInWithEmail: async (email: string, password: string) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw error;
        set({ session: data.session });
    },

    signUpWithEmail: async (email: string, password: string, fullName?: string) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                },
            },
        });
        if (error) throw error;
        // Note: After signup, user might need to confirm email
        set({ session: data.session });
    },

    signOut: async () => {
        try {
            await supabase.auth.signOut();
        } finally {
            set({ session: null });
        }
    },
}));
