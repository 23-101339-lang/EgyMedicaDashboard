import { supabase } from './supabase';

const makeService = (table) => ({
    getAll: (options = {}) => {
        let q = supabase.from(table).select(options.select || '*');
        if (options.order) q = q.order(options.order.col, { ascending: options.order.asc ?? false });
        if (options.limit) q = q.limit(options.limit);
        if (options.filters) {
            options.filters.forEach(([col, op, val]) => {
                q = q.filter(col, op, val);
            });
        }
        return q;
    },
    getById: (id, select = '*') => supabase.from(table).select(select).eq('id', id).single(),
    create: (data) => supabase.from(table).insert(data).select().single(),
    update: (id, data) => supabase.from(table).update(data).eq('id', id).select().single(),
    delete: (id) => supabase.from(table).delete().eq('id', id),
});

export const bookingsService = makeService('bookings');
export const exhibitorsService = makeService('exhibitors');
export const boothsService = makeService('booths');
export const schedulesService = makeService('schedules');
export const speakersService = makeService('speakers');
export const faqService = makeService('faq');
export const announcementsService = makeService('announcements');
export const galleryService = makeService('gallery');
export const notificationsService = makeService('notifications');
export const usersService = makeService('users');
export const sectionsService = makeService('homepage_sections');

export const settingsService = {
    getAll: () => supabase.from('settings').select('*'),
    upsert: (key, value) =>
        supabase.from('settings').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' }),
    getByKey: (key) => supabase.from('settings').select('value').eq('key', key).single(),
};
