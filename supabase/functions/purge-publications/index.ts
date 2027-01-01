// Quartier Coop · fonction Supabase « purge-publications »
// Chaque nuit : supprime les publications périmées ET leurs photos (espace « photos-plats »),
// puis note chaque suppression dans le journal (titre, structure, date : jamais de photo).
//
// Durées de conservation après la fin de la publication :
//   plats du jour : 15 jours après la date de publication
//   événements    : 3 mois après la fin (ou après le début s'il n'y a pas de date de fin)
//   bons plans    : 1 mois après la date de fin
// Les actualités (sans date de fin) ne sont pas touchées.
//
// Secret requis : PURGE_SECRET  (Supabase > Edge Functions > Secrets)
// Essai à blanc (ne supprime rien) : ajouter ?simule=1 à l'adresse.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const JOURS_PLATS = 15;
const MOIS_EVENEMENTS = 3;
const MOIS_BONS_PLANS = 1;

const BUCKET = "photos-plats";

function ilYaJours(n: number): Date { const d = new Date(); d.setUTCDate(d.getUTCDate() - n); return d; }
function ilYaMois(n: number): Date { const d = new Date(); d.setUTCMonth(d.getUTCMonth() - n); return d; }
const jour = (d: Date) => d.toISOString().slice(0, 10);

Deno.serve(async (req) => {
  const secret = Deno.env.get("PURGE_SECRET");
  if (!secret || req.headers.get("x-purge-secret") !== secret) {
    return new Response("Accès refusé", { status: 401 });
  }
  const simule = new URL(req.url).searchParams.get("simule") === "1";

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false },
  });

  // 1. Les publications périmées (avec le nom de la structure pour le journal)
  const coupures = {
    plats: jour(ilYaJours(JOURS_PLATS)),
    evenements: ilYaMois(MOIS_EVENEMENTS).toISOString(),
    bons_plans: jour(ilYaMois(MOIS_BONS_PLANS)),
  };
  const requetes = {
    plats: db.from("plats").select("id,titre,photo_path,acteurs(nom)").lt("publie_le", coupures.plats),
    evenements: db.from("evenements").select("id,titre,photo_path,acteurs(nom)")
      .or(`fin.lt.${coupures.evenements},and(fin.is.null,debut.lt.${coupures.evenements})`),
    bons_plans: db.from("bons_plans").select("id,titre,photo_path,acteurs(nom)").lt("fin", coupures.bons_plans),
  };
  const perimees: Record<string, any[]> = {};
  for (const [table, q] of Object.entries(requetes)) {
    const { data, error } = await q;
    if (error) return new Response(`Erreur de lecture (${table}) : ${error.message}`, { status: 500 });
    perimees[table] = data ?? [];
  }

  // 2. Les photos à supprimer, sauf celles encore utilisées par une publication qui reste
  const aSupprimer = new Set<string>();
  for (const lignes of Object.values(perimees)) for (const l of lignes) if (l.photo_path) aSupprimer.add(l.photo_path);
  if (aSupprimer.size) {
    const idsPerimes = Object.fromEntries(Object.entries(perimees).map(([t, l]) => [t, new Set(l.map((x) => x.id))]));
    for (const table of ["plats", "evenements", "actualites", "bons_plans"]) {
      const { data, error } = await db.from(table).select("id,photo_path").not("photo_path", "is", null);
      if (error) return new Response(`Erreur de lecture (${table}) : ${error.message}`, { status: 500 });
      for (const l of data ?? []) if (!(idsPerimes[table]?.has(l.id))) aSupprimer.delete(l.photo_path);
    }
  }

  const resume = {
    simulation: simule,
    plats: perimees.plats.length,
    evenements: perimees.evenements.length,
    bons_plans: perimees.bons_plans.length,
    photos: aSupprimer.size,
  };
  if (simule) return Response.json({ ...resume, exemples: Object.fromEntries(Object.entries(perimees).map(([t, l]) => [t, l.slice(0, 5).map((x) => x.titre)])) });

  // 3. D'abord les photos : si leur suppression échoue, on ne touche à rien et on réessaie la nuit suivante
  if (aSupprimer.size) {
    const { error } = await db.storage.from(BUCKET).remove([...aSupprimer]);
    if (error) return new Response(`Erreur de suppression des photos : ${error.message}`, { status: 500 });
  }

  // 4. Ensuite les publications, puis une ligne de journal par publication supprimée (sans photo)
  const lignesJournal: any[] = [];
  for (const [table, lignes] of Object.entries(perimees)) {
    if (!lignes.length) continue;
    const { error } = await db.from(table).delete().in("id", lignes.map((l) => l.id));
    if (error) return new Response(`Erreur de suppression (${table}) : ${error.message}`, { status: 500 });
    for (const l of lignes) {
      lignesJournal.push({
        auteur_email: "nettoyage automatique",
        action: "purge_auto",
        cible: (l.acteurs as any)?.nom ?? table,
        detail: `${table === "evenements" ? "événement" : table === "plats" ? "plat" : "bon plan"} : ${l.titre}`,
      });
    }
  }
  if (lignesJournal.length) {
    const { error } = await db.from("journal").insert(lignesJournal);
    if (error) return new Response(`Publications supprimées, mais journal non écrit : ${error.message}`, { status: 500 });
  }
  return Response.json(resume);
});
