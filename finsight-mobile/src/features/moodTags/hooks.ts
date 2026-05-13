import { useCallback, useEffect, useState } from 'react';

import { useAuthStore } from '@/src/features/auth/store';
import { createMoodTag, deleteMoodTag, getMoodTags, MoodTagInput, updateMoodTag } from './api';
import { MoodTag } from './types';

export function useMoodTags() {
    const session = useAuthStore((state) => state.session);
    const userId = session?.user?.id;

    const [moodTags, setMoodTags] = useState<MoodTag[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadMoodTags = useCallback(async () => {
        if (!userId) {
            setError('Kullanici bilgisi bulunamadi.');
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await getMoodTags(userId);
            setMoodTags(data);
        } catch (fetchError) {
            console.error(fetchError);
            setError('Ruh hali etiketleri yuklenemedi.');
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        loadMoodTags();
    }, [loadMoodTags]);

    const addMoodTag = async (input: MoodTagInput) => {
        if (!userId) return;

        setIsSaving(true);
        setError(null);

        try {
            const created = await createMoodTag(userId, input);
            setMoodTags((current) => [...current, created]);
            return created;
        } catch (saveError) {
            console.error(saveError);
            setError('Ruh hali etiketi kaydedilemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    const editMoodTag = async (moodTagId: string, input: MoodTagInput) => {
        setIsSaving(true);
        setError(null);

        try {
            const updated = await updateMoodTag(moodTagId, input);
            setMoodTags((current) =>
                current.map((item) => (item.id === updated.id ? updated : item))
            );
            return updated;
        } catch (saveError) {
            console.error(saveError);
            setError('Ruh hali etiketi kaydedilemedi.');
            throw saveError;
        } finally {
            setIsSaving(false);
        }
    };

    const removeMoodTag = async (moodTagId: string) => {
        setIsSaving(true);
        setError(null);

        try {
            await deleteMoodTag(moodTagId);
            setMoodTags((current) => current.filter((item) => item.id !== moodTagId));
        } catch (deleteError) {
            console.error(deleteError);
            setError('Ruh hali etiketi silinemedi.');
            throw deleteError;
        } finally {
            setIsSaving(false);
        }
    };

    return {
        moodTags,
        isLoading,
        isSaving,
        error,
        addMoodTag,
        editMoodTag,
        removeMoodTag,
    };
}
