-- Quartier Coop · Carte « Santé du site » (Plus > Administration)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Peut être relancé sans danger.
-- Ne fait que LIRE des chiffres : aucune donnée n'est modifiée ni supprimée.
-- Réservé aux administrateurs et au propriétaire du site.

create or replace function admin_sante() returns json
language plpgsql security definer stable set search_path = public as $$
declare
  stock bigint;
  nb_fichiers bigint;
begin
  if auth.uid() is null or not exists (
    select 1 from membres
    where user_id = auth.uid() and role in ('administrateur', 'proprietaire')
  ) then
    raise exception 'Réservé aux administrateurs' using errcode = '42501';
  end if;

  select coalesce(sum((metadata->>'size')::bigint), 0), count(*)
    into stock, nb_fichiers
    from storage.objects;

  return json_build_object(
    'db_octets',        pg_database_size(current_database()),
    'stockage_octets',  stock,
    'fichiers',         nb_fichiers,
    'actifs_30j',       (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'comptes',          (select count(*) from auth.users),
    'structures',       (select count(*) from acteurs),
    'evenements',       (select count(*) from evenements),
    'plats',            (select count(*) from plats),
    'le',               now()
  );
end $$;

-- Seuls les comptes connectés peuvent l'appeler (et la fonction refuse les non-administrateurs).
revoke all on function admin_sante() from public, anon;
grant execute on function admin_sante() to authenticated;
