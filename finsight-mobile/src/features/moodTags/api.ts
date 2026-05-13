import { supabase } from '@/src/services/supabase';
import { MoodTag } from './types';

export type MoodTagInput = {
    name: string;
    emoji?: string;
    colorCode?: string;
};

const normalizeMoodTag = (item: any): MoodTag => ({
    ...item,
    emoji: item.emoji ?? null,
    color_code: item.color_code ?? null,
});

export const getMoodTags = async (userId: string): Promise<MoodTag[]> => {
    const { data, error } = await supabase
        .from('mood_tags')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true });

    if (error) throw error;

    return (data ?? []).map(normalizeMoodTag);
};

export const createMoodTag = async (userId: string, input: MoodTagInput): Promise<MoodTag> => {
    const { data, error } = await supabase
        .from('mood_tags')
        .insert({
            user_id: userId,
            name: input.name,
            emoji: input.emoji?.trim() || null,
            color_code: input.colorCode?.trim() || null,
        })
        .select('*')
        .single();

    if (error) throw error;

    return normalizeMoodTag(data);
};

export const updateMoodTag = async (moodTagId: string, input: MoodTagInput): Promise<MoodTag> => {
    const { data, error } = await supabase
        .from('mood_tags')
        .update({
            name: input.name,
            emoji: input.emoji?.trim() || null,
            color_code: input.colorCode?.trim() || null,
        })
        .eq('id', moodTagId)
        .select('*')
        .single();

    if (error) throw error;

    return normalizeMoodTag(data);
};

export const deleteMoodTag = async (moodTagId: string): Promise<void> => {
    const { error } = await supabase
        .from('mood_tags')
        .delete()
        .eq('id', moodTagId);

    if (error) throw error;
};
