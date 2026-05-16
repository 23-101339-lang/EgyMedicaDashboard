import { supabase } from './supabase';

export const uploadsService = {
    upload: async (bucket, path, file) => {
        const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
        if (error) throw error;
        const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(path);
        return urlData.publicUrl;
    },

    delete: async (bucket, path) => {
        const { error } = await supabase.storage.from(bucket).remove([path]);
        if (error) throw error;
    },

    list: (bucket, folder = '') =>
        supabase.storage.from(bucket).list(folder),
};
