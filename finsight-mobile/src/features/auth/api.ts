import { supabase } from '@/src/services/supabase';

export interface UserProfile {
    id: string;
    email?: string;
    full_name?: string;
    avatar_url?: string | null;
    updated_at?: string;
}

export const authApi = {
    getUserProfile: async (userId: string): Promise<UserProfile | null> => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) {
                // If profile table doesn't exist or user not found, return null
                // We will rely on auth metadata in that case
                console.log('Profile fetch error (might be expected if table missing):', error.message);
                return null;
            }

            return data;
        } catch (error) {
            return null;
        }
    },

    updateProfile: async (userId: string, updates: Partial<UserProfile>) => {
        const { error } = await supabase
            .from('profiles')
            .upsert({ id: userId, ...updates });

        if (error) {
            throw error;
        }
    }
};
