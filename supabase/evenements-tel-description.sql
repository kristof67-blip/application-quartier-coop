-- Quartier Coop · événements : numéro de téléphone dans le champ « lien » + champ « description »
-- À coller dans Supabase > SQL Editor > « New snippet », puis « Run ».
-- À lancer AVANT de mettre en ligne la mise à jour du site (sinon la base refuserait les nouveaux événements).
-- Peut être relancé sans danger. Ne supprime ni ne modifie aucune donnée existante.

-- 1. La colonne « description » (déjà présente dans la plupart des cas)
alter table evenements add column if not exists description text;

-- 2. Règles de validité : le lien peut être une adresse https:// OU un numéro « tel:+33388123456 »
alter table evenements drop constraint if exists evenements_medias_check;
alter table evenements add constraint evenements_medias_check check (
  (lien is null or (
      (lien ~* '^https://[^[:space:]"''<>]+$' or lien ~ '^tel:\+[1-9][0-9]{7,14}$')
      and char_length(lien) <= 300))
  and (lien_texte is null or char_length(lien_texte) <= 40)
  and (photo_path is null or photo_path ~ '^[0-9a-f-]{36}/[A-Za-z0-9._-]+\.jpg$')
);

-- 3. Description : 500 caractères au maximum
alter table evenements drop constraint if exists evenements_description_check;
alter table evenements add constraint evenements_description_check
  check (description is null or char_length(description) <= 500) not valid;

-- Pour vérifier :  select titre, lien, description from evenements order by created_at desc limit 5;
