-- Quartier Coop · Plats du jour programmés (jusqu'à 8 jours à l'avance)
-- À coller dans Supabase > SQL Editor > New query, puis « Run ». Peut être relancé sans danger.
-- Facultatif : le site fonctionne sans ce script, qui ajoute seulement des garde-fous.

-- 1. La date par défaut d'un plat suit l'heure de Paris (et non l'heure UTC).
alter table plats alter column publie_le set default (now() at time zone 'Europe/Paris')::date;

-- 2. Garde-fou : un plat ne peut être programmé qu'entre aujourd'hui et dans 8 jours.
--    (Contrôle fait seulement à la création, ou quand la date est modifiée.)
create or replace function plats_controle_date() returns trigger
language plpgsql set search_path = public as $$
declare auj date := (now() at time zone 'Europe/Paris')::date;
begin
  if tg_op = 'INSERT' or new.publie_le is distinct from old.publie_le then
    if new.publie_le < auj - 1 or new.publie_le > auj + 8 then
      raise exception 'Un plat se programme entre aujourd''hui et dans 8 jours.';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists plats_controle_date on plats;
create trigger plats_controle_date
  before insert or update on plats
  for each row execute function plats_controle_date();

-- 3. Accélère la lecture des plats par structure et par jour.
create index if not exists plats_acteur_date on plats (acteur_id, publie_le);
