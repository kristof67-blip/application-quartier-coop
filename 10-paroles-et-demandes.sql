-- Quartier Coop · Étape 10 : Paroles à l'abri d'un envoi en masse, demandes d'accès pro plus souples
-- À coller dans SQL Editor > « Create a new snippet », puis « Run ». Peut être relancé sans danger.
-- À exécuter APRÈS 09-lot1-securite.sql. Ne supprime ni ne modifie aucun sujet ni aucune demande.
--
-- Contenu :
--   1. Paroles : 5 sujets par heure au maximum depuis une même connexion à internet. Une seule personne
--      ne peut plus remplir la file d'attente ; le plafond général passe de 100 à 500 sujets en attente.
--   2. Demandes d'accès pro : le demandeur écrit librement le nom de sa structure. Si elle existe déjà, la demande
--      y est reliée toute seule ; l'administrateur peut toujours choisir une autre structure en acceptant.

-- 1. PAROLES ------------------------------------------------------------------------
-- Adresse internet de l'envoi, gardée une heure pour compter, puis effacée. Table invisible depuis le site.
create table if not exists quota_signalements (
  adresse text not null,
  created_at timestamptz not null default now()
);
create index if not exists quota_signalements_idx on quota_signalements (adresse, created_at);
alter table quota_signalements enable row level security;
revoke all on quota_signalements from anon, authenticated;

-- Adresse transmise par Cloudflare (le visiteur ne peut pas la falsifier, contrairement à x-forwarded-for).
-- IPv6 : tout le réseau /64 compte pour une connexion. Adresse absente ou illisible : null, donc pas de limite
-- par connexion, plutôt que de bloquer tout le monde.
create or replace function adresse_visiteur() returns text
language plpgsql stable set search_path = public as $$
declare a inet;
begin
  a := (nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip')::inet;
  if family(a) = 6 then return network(set_masklen(a, 64))::text; end if;
  return host(a);
exception when others then
  return null;
end
$$;
revoke all on function adresse_visiteur() from public, anon, authenticated;

create or replace function limite_signalements() returns trigger
language plpgsql security definer set search_path = public as $$
declare a text := adresse_visiteur();
begin
  delete from quota_signalements where created_at < now() - interval '1 hour';
  if a is not null then
    perform pg_advisory_xact_lock(hashtext('paroles ' || a));     -- deux envois simultanés ne passent pas
    if (select count(*) from quota_signalements where adresse = a) >= 5 then
      raise exception 'Cinq sujets par heure au maximum : réessayez dans une heure.';
    end if;
    insert into quota_signalements (adresse) values (a);
  end if;
  if (select count(*) from signalements where statut = 'en_attente') >= 500 then
    raise exception 'Trop de sujets attendent une relecture : réessayez plus tard.';
  end if;
  return new;
end
$$;
-- (le déclencheur « limite_signalements_avant » existe déjà et appelle cette fonction)

-- Effacement des adresses chaque heure, même si personne n'écrit (si pg_cron est activé).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('efface-adresses-paroles', '7 * * * *',
      'delete from public.quota_signalements where created_at < now() - interval ''1 hour''');
  end if;
end $$;

-- 2. DEMANDES D'ACCÈS PRO -------------------------------------------------------------
create or replace function demande_prepare() returns trigger
language plpgsql security definer set search_path = public, auth as $$
begin
  new.email := (select email from auth.users where id = new.user_id);
  new.statut := 'en_attente';
  new.traite_par := null;
  new.structure_nom := btrim(translate(new.structure_nom, '<>', ''));   -- pas de code dans un nom affiché
  if new.acteur_id is null then
    select id into new.acteur_id from acteurs where lower(nom) = lower(new.structure_nom) limit 1;
    if new.acteur_id is not null then new.structure_nom := null; end if;
  end if;
  if (select count(*) from demandes_pro where user_id = new.user_id) >= 5 then
    raise exception 'Trop de demandes pour ce compte';
  end if;
  return new;
end
$$;

-- Pour vérifier, après avoir envoyé un sujet depuis le site (doit afficher une adresse, pas 0 ligne) :
--   select adresse, created_at from quota_signalements;
-- Si la table reste vide, l'adresse n'est pas transmise : la limite par connexion ne s'applique pas.
