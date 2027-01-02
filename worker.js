// Vraies adresses pour deux rubriques : quartiercoop.fr/transports et quartiercoop.fr/agenda.
// Le contenu vient toujours de index.html : ici, on change seulement ce que lisent Google et les aperçus de partage,
// et on ouvre la bonne rubrique dès l'affichage. Les mêmes titres figurent dans index.html (variable PGS).
const PAGES = {
  "/transports": {
    vue: "transports",
    titre: "Tram et bus au quartier Coop, Strasbourg : horaires en temps réel",
    texte: "Prochains trams et bus aux arrêts Starcoop, Capitainerie et Coopérative du quartier Coop à Strasbourg : horaires prévus et temps réel."
  },
  "/agenda": {
    vue: "agenda",
    titre: "Agenda du quartier Coop, Strasbourg : sorties et événements",
    texte: "Les prochaines sorties au quartier Coop à Strasbourg : événements, expositions, ateliers et rendez-vous des lieux du quartier."
  }
};
const SITE = "https://quartiercoop.fr";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const chemin = url.pathname.replace(/\/+$/, "");
    const page = PAGES[chemin];
    if (!page) return env.ASSETS.fetch(request);
    if (url.pathname !== chemin) return Response.redirect(url.origin + chemin + url.search, 301);

    const accueil = await env.ASSETS.fetch(new Request(url.origin + "/", request));
    if (!accueil.ok) return accueil;
    const attribut = (nom, valeur) => ({ element(e) { e.setAttribute(nom, valeur); } });
    return new HTMLRewriter()
      .on("title", { element(e) { e.setInnerContent(page.titre); } })
      .on('link[rel="canonical"]', attribut("href", SITE + chemin))
      .on('meta[name="description"]', attribut("content", page.texte))
      .on('meta[property="og:title"]', attribut("content", page.titre))
      .on('meta[property="og:description"]', attribut("content", page.texte))
      .on('meta[property="og:url"]', attribut("content", SITE + chemin))
      .on("section#v-home", attribut("class", "view"))
      .on("section#v-" + page.vue, attribut("class", "view on"))
      .transform(accueil);
  }
};
