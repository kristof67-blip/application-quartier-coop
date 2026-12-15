// Quartier Coop : e-mail aux administrateurs et au propriétaire à chaque nouvelle demande d'accès pro.
// Fonction Supabase "alerte-demande", appelée par un Database Webhook sur demandes_pro (INSERT).
// Envoi par l'API Brevo (le même service que les e-mails de connexion).
//
// Secrets requis (Supabase > Edge Functions > Secrets) :
//   WEBHOOK_SECRET  texte secret, identique à l'en-tête « x-webhook-secret » du webhook
//   BREVO_API_KEY   clé API Brevo restreinte aux e-mails transactionnels
//   MAIL_FROM       adresse d'expédition validée dans Brevo (ex. christophe@quartiercoop.fr)
// Secret facultatif :
//   ALERT_TO        adresse(s) qui reçoivent l'alerte (séparées par des virgules, ex. hello@quartiercoop.fr).
//                   Absent : l'alerte va aux comptes administrateur et propriétaire du site.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

Deno.serve(async (req) => {
  const secret = Deno.env.get("WEBHOOK_SECRET");
  if (!secret || req.headers.get("x-webhook-secret") !== secret) {
    return new Response("interdit", { status: 401 });
  }
  const { record } = await req.json();
  if (!record) return new Response("rien", { status: 200 });

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  let structure = record.structure_nom || "";
  if (!structure && record.acteur_id) {
    const { data } = await sb.from("acteurs").select("nom").eq("id", record.acteur_id).maybeSingle();
    structure = data?.nom || "";
  }
  const to: { email: string }[] = [];
  const fixes = (Deno.env.get("ALERT_TO") ?? "").split(",").map((a) => a.trim()).filter(Boolean);
  if (fixes.length) {
    for (const email of fixes) to.push({ email });
  } else {
    const { data: eq } = await sb.from("membres").select("user_id").in("role", ["administrateur", "proprietaire"]);
    for (const m of eq || []) {
      const { data } = await sb.auth.admin.getUserById(m.user_id);
      if (data?.user?.email) to.push({ email: data.user.email });
    }
  }
  if (!to.length) return new Response("aucun destinataire", { status: 200 });

  const html = `<p>Nouvelle demande d'accès sur Quartier Coop.</p>
<ul><li><b>Structure :</b> ${esc(structure)}${record.acteur_id ? "" : " (nouvelle structure)"}</li>
<li><b>Fonction :</b> ${esc(record.fonction)}</li>
<li><b>Adresse du demandeur :</b> ${esc(record.email)}</li>
<li><b>Message :</b> ${esc(record.message) || "—"}</li></ul>
<p>Pour l'examiner : ouvrez le site, onglet Plus &gt; Compte &gt; Administration &gt; Demandes d'accès pro.</p>`;

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": Deno.env.get("BREVO_API_KEY") ?? "", "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Quartier Coop", email: Deno.env.get("MAIL_FROM") },
      to,
      subject: "Quartier Coop : nouvelle demande d'accès",
      htmlContent: html,
    }),
  });
  return new Response(await r.text(), { status: r.ok ? 200 : 502 });
});
