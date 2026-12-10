-- Fige le search_path de la fonction de mise à jour (alerte de sécurité Supabase 0011).
alter function public.set_updated_at() set search_path = '';
