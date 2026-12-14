// Quartier Coop · fonction Supabase « notifier-demande »
// Envoie un e-mail à l'administrateur dès qu'une demande d'accès est déposée (table demandes_pro),
// par n'importe quel compte, y compris un habitant. L'envoi passe par l'API de Brevo.
//
// Déclenchement : Supabase > Database > Webhooks, sur INSERT dans « demandes_pro ».
// Secrets requis (Supabase > Edge Functions > Secrets) :
//   NOTIF_SECRET   texte secret, identique à l'en-tête « x-notif-secret » du webhook
//   BREVO_API_KEY  clé API Brevo (Brevo > SMTP et API > Clés API)
//   NOTIF_DE       adresse d'expédition validée dans Brevo (ex. hello@quartiercoop.fr)
//   NOTIF_A        adresse qui reçoit l'alerte
// Le message est envoyé en texte brut : le contenu saisi par le demandeur ne peut pas y injecter de code.

Deno.serve(async (req) => {
  const secret = Deno.env.get("NOTIF_SECRET");
  if (!secret || req.headers.get("x-notif-secret") !== secret) return new Response("Accès refusé", { status: 401 });

  let payload: any;
  try { payload = await req.json(); } catch { return new Response("Requête illisible", { status: 400 }); }
  if (payload?.type !== "INSERT" || payload?.table !== "demandes_pro") return new Response("Ignoré", { status: 200 });

  const d = payload.record ?? {};
  const propre = (v: unknown, n: number) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, n);
  const texte = [
    "Une nouvelle demande d'accès vient d'être déposée sur Quartier Coop.",
    "",
    `Structure : ${propre(d.structure_nom, 80) || "(structure déjà référencée)"}`,
    `Fonction : ${propre(d.fonction, 80)}`,
    `Adresse du demandeur : ${propre(d.email, 120)}`,
    `Message : ${propre(d.message, 500) || "(aucun)"}`,
    "",
    "Pour la traiter : https://quartiercoop.fr, onglet Plus, puis Administration, rubrique « Demandes d'accès ».",
  ].join("\n");

  const rep = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": Deno.env.get("BREVO_API_KEY") ?? "", "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Quartier Coop", email: Deno.env.get("NOTIF_DE") },
      to: [{ email: Deno.env.get("NOTIF_A") }],
      subject: "Quartier Coop : nouvelle demande d'accès",
      textContent: texte,
    }),
  });
  if (!rep.ok) return new Response(`Brevo a refusé l'envoi (${rep.status})`, { status: 502 });
  return new Response("Envoyé", { status: 200 });
});
