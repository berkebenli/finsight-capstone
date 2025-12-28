import { create } from 'zustand';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../../services/supabase';

type AuthState = {
    session: Session | null;
    loading: boolean;
    initialize: () => Promise<void>;
    signInWithGoogle: () => Promise<void>; // Simplified for MVP
    signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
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
            set({ loading: false });
        }
    },

    signInWithGoogle: async () => {
        // For React Native Expo, we'd typically use specialized Oauth implementation
        // For this MVP, we might assume the user implements the UI for this or use email/password
        // Leaving this placeholder or we can implement email login if preferred.
        // For now, let's just allow generic sign in if needed.
        console.warn("Auth UI needs implementation");
    },

    signOut: async () => {
        await supabase.auth.signOut();
        set({ session: null });
    },
}));
