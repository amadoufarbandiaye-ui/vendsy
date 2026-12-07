// VENDSY : génération par modèles et règles locales (aucune IA, aucun envoi de données)
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// Prix de base (état "bon") par catégorie, en euros
const CATS = {"Vêtements femme":14,"Vêtements homme":14,"Vêtements enfant":8,"Chaussures":22,"Sacs & accessoires":18,"Électronique":60,"Maison & déco":15,"Jeux & jouets":10,"Livres & médias":5,"Sport & loisirs":20,"Beauté":10,"Autre":12};

// État : [coefficient de prix, phrase de description]
const ST = {
  "Neuf avec étiquette":[1.7,["Article neuf, jamais porté ni utilisé, avec son étiquette.","Neuf avec étiquette : l'article n'a jamais servi.","Article neuf et encore étiqueté, jamais utilisé."]],
  "Neuf sans étiquette":[1.45,["Article neuf, jamais porté ni utilisé, vendu sans étiquette.","Neuf sans étiquette : l'article n'a jamais servi.","Article neuf, jamais utilisé, sans son étiquette."]],
  "Très bon état":[1.15,["Article en très bon état, très peu utilisé, sans défaut notable.","Très bon état général, peu de signes d'utilisation.","Article en très bon état, bien conservé."]],
  "Bon état":[.9,["Article en bon état, avec de légères traces d'usage normal.","Bon état général, quelques traces d'usage normales.","Article en bon état, avec les petites marques d'une utilisation courante."]],
  "État correct":[.65,["Article en état correct : des signes d'usure sont visibles, voir les photos.","État correct, avec des marques d'usure visibles. Voir les photos.","Article avec des signes d'usure assumés, à voir sur les photos."]]
};

// Coefficient selon la marque (luxe, premium, petit prix)
const TIERS = [
  [6, "gucci,louis vuitton,chanel,dior,hermes,prada,saint laurent,balenciaga,burberry,fendi,celine"],
  [2.2, "nike,adidas,levi,lacoste,ralph lauren,tommy,calvin klein,north face,carhartt,patagonia,converse,vans,new balance,apple,samsung,sony,nintendo,ray-ban,dr martens,asics,puma,sandro,maje,zadig"],
  [.7, "zara,h&m,shein,kiabi,primark,mango,uniqlo,bershka,pull&bear,stradivarius"]
];

const low = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = s => low(s).replace(/[^a-z0-9]/g, "");
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const tier = b => { b = low(b); for (const [m, l] of TIERS) if (l.split(",").some(w => b.includes(w))) return m; return 1; };
const nice = n => n < 20 ? Math.max(2, Math.round(n)) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10;
const COEF = {"Neuf avec étiquette": .75, "Neuf sans étiquette": .65, "Très bon état": .5, "Bon état": .4, "État correct": .28};
const neuf = a => parseFloat(String(a.neuf || "").replace(",", ".")) || 0;
const prices = a => {
  const p = neuf(a) > 0 ? neuf(a) * COEF[a.etat] : CATS[a.cat] * tier(a.marque) * ST[a.etat][0];
  return [.85, 1, 1.2].map(m => nice(p * m));
};
const basis = a => neuf(a) > 0
  ? `Estimation indicative : environ ${Math.round(COEF[a.etat] * 100)} % de ton prix neuf selon l'état. Ce n'est pas une cote du marché.`
  : "Estimation générale (catégorie, marque, état). Indique le prix neuf pour l'affiner. Ce n'est pas une cote du marché.";

const titles = a => {
  if (ai) return ai.titres;
  const T = a.taille && "Taille " + a.taille, j = (x, s) => x.filter(Boolean).join(s);
  const nb = j([a.nom, a.marque], " ");
  return [
    j([nb, a.couleur, T, a.etat], " – "),
    j([a.marque, a.nom, a.couleur, T], " ") + " | " + a.etat,
    a.etat + " : " + j([nb, a.couleur, T], ", ")
  ];
};

const pick = a => a[Math.floor(Math.random() * a.length)];
const HI = {Vinted:["Bonjour 😊","Coucou 👋","Salut !","Hello 🙂"], Leboncoin:["Bonjour,","Bonjour et merci de votre visite,","Bonne journée,"], Autre:["Bonjour,","Bonjour !","Hello,"]};
const INTRO = [(n,b)=>`Je mets en vente : ${n}${b}.`,(n,b)=>`À vendre : ${n}${b}.`,(n,b)=>`Mise en vente : ${n}${b}.`,(n,b)=>`Nouvelle annonce : ${n}${b}.`];
const HOOK = {
  mode:["Une pièce facile à associer, idéale pour renouveler une garde-robe.","À petit prix, une bonne occasion de se faire plaisir.","Un article qui ne demande qu'à retrouver une seconde vie."],
  autre:["Une bonne occasion à petit prix.","Un article qui ne demande qu'à retrouver une seconde vie.","Une belle occasion de se faire plaisir sans se ruiner."]
};
const ASK = {
  tu:["Les photos font partie de la description. Une question ? N'hésite pas à m'écrire !","Regarde bien les photos pour te faire une idée précise, et écris-moi si tu as une question.","Tous les détails sont sur les photos. Je réponds volontiers à tes questions !"],
  vous:["Les photos font partie de la description. N'hésitez pas à me contacter pour toute question.","Merci de bien regarder les photos pour vous faire une idée précise. Je réponds volontiers à vos questions.","Tous les détails sont visibles sur les photos. Une question ? Écrivez-moi."]
};
const END = {
  Vinted:["Envoi rapide et soigné, remise en main propre possible. Possibilité de lot : écris-moi 💜","Envoi rapide et emballage soigné. Je fais des prix groupés pour plusieurs articles 📦","Envoi soigné, discussion possible dans le respect 😉"],
  Leboncoin:["Remise en main propre privilégiée (paiement en espèces). Envoi possible sur demande.","Remise en main propre de préférence. Envoi possible, frais à la charge de l'acheteur.","Disponible en main propre. Envoi possible après accord."],
  Autre:["Envoi rapide et soigné, ou remise en main propre selon ce qui t'arrange.","Remise en main propre ou envoi soigné, au choix.","Envoi soigné possible, ou remise en main propre."]
};
const details = (a, V) => {
  const r = [["Marque", a.marque], ["Catégorie", a.cat], ["Taille", a.taille], ["Couleur", a.couleur], ["État", a.etat]].filter(x => x[1]);
  const f = Math.floor(Math.random() * 3);
  if (f == 0) return "Caractéristiques :\n" + r.map(x => `• ${x[0]} : ${x[1]}`).join("\n");
  if (f == 1) return "En bref :\n" + r.map(x => `${V ? "✔️" : "–"} ${x[0]} : ${x[1]}`).join("\n");
  return "Détails : " + r.filter(x => x[0] != "État").map(x => `${x[0].toLowerCase()} ${x[1]}`).join(" | ") + ".";
};
const desc = a => {
  const V = a.plat == "Vinted", L = a.plat == "Leboncoin", b = a.marque ? " – " + a.marque : "";
  const g = /^(Vêtements|Chaussures|Sacs)/.test(a.cat) ? "mode" : "autre";
  const tags = V ? "\n\n" + [a.marque, a.couleur, a.cat].filter(Boolean).map(x => "#" + slug(x)).concat(pick(["#bonplan", "#occasion", "#secondemain"])).join(" ") : "";
  return [
    `${pick(HI[a.plat])} ${pick(INTRO)(a.nom, b)}`,
    `${pick(ST[a.etat][1])} ${pick(HOOK[g])}`,
    details(a, V),
    pick(L ? ASK.vous : ASK.tu),
    pick(END[a.plat])
  ].join("\n\n") + tags;
};

// ---------- Interface ----------
const form = $("#form"), res = $("#result");
let ad, pr, ti = 0, pi = 1, url;

const toast = m => {
  const t = $("#toast"); t.textContent = m; t.classList.add("on");
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("on"), 1800);
};
const chips = (el, name, list, def) => $(el).innerHTML = list.map((v, i) =>
  `<label><input type="radio" name="${name}" value="${v}"${i == def ? " checked" : ""}><span>${v}</span></label>`).join("");
const setImg = f => {
  url && URL.revokeObjectURL(url); url = f ? URL.createObjectURL(f) : "";
  $$(".pimg").forEach(i => { url ? i.src = url : i.removeAttribute("src"); i.hidden = !url; });
  $("#phtxt").hidden = !!url;
};
const showPrice = () => { $$("#prices button").forEach((b, i) => b.classList.toggle("on", i == pi)); $("#bigPrice").textContent = pr[pi] + " €"; };
const render = () => {
  $("#outTitle").value = titles(ad)[ti % 3];
  $("#outDesc").value = ai ? ai.description : desc(ad);
  $("#basis").textContent = basis(ad);
  const q = encodeURIComponent([ad.marque, ad.nom].filter(Boolean).join(" "));
  $("#lnkV").href = "https://www.vinted.fr/catalog?search_text=" + q;
  $("#lnkL").href = "https://www.leboncoin.fr/recherche?text=" + q;
  $("#prices").innerHTML = ["Vente rapide", "Conseillé", "Ambitieux"].map((l, i) =>
    `<button type="button"><small>${l}</small><b>${pr[i]} €</b></button>`).join("");
  showPrice();
};

// ---------- IA (backend Cloudflare Worker, voir worker.js) ----------
const API = (window.VENDSY_API || "").replace(/\/$/, "");
let ai = null, seen = [];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
if (API) {
  $(".trust").textContent = "Gratuit, sans compte. Une vraie IA analyse ta photo et rédige l'annonce ; les prix restent des estimations indicatives.";
  $(".foot").textContent = "Quand tu ajoutes une photo, elle est envoyée à un service d'IA (Cloudflare Workers AI) pour être analysée, et VENDSY ne la conserve pas. Les champs de l'annonce sont envoyés au même service pour la rédaction. Les polices viennent de Google Fonts.";
}
const post = async (path, body) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 45000);
  try {
    const r = await fetch(API + path, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body), signal: c.signal});
    if (!r.ok) throw new Error("http_" + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
};
const toDataUrl = f => new Promise((ok, ko) => {
  const i = new Image(), u = URL.createObjectURL(f);
  i.onload = () => {
    const k = Math.min(1, 1024 / Math.max(i.width, i.height)), c = document.createElement("canvas");
    c.width = Math.round(i.width * k); c.height = Math.round(i.height * k);
    c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
    URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .82));
  };
  i.onerror = ko; i.src = u;
});
const fill = (name, v) => {
  const el = form.elements[name];
  if (el && v && (!el.value.trim() || el.classList.contains("auto"))) { el.value = v; el.classList.add("auto"); }
};
async function analyze(f) {
  if (!API || !f) return;
  const box = $(".photo");
  box.classList.add("scanning"); $("#seen").hidden = true;
  try {
    const r = await post("/analyze", {image: await toDataUrl(f)});
    if (r.erreur) throw new Error(r.erreur);
    fill("nom", r.nom); fill("couleur", r.couleur); fill("taille", r.taille); fill("marque", r.marque);
    if (CATS[r.categorie]) { form.elements.cat.value = r.categorie; form.elements.cat.classList.add("auto"); }
    seen = (r.details || []).slice(0, 5);
    $("#seen").innerHTML = seen.map(d => `<span>${esc(d)}</span>`).join("") + "<small>Détecté sur la photo : vérifie avant de publier.</small>";
    $("#seen").hidden = !seen.length;
    toast(r.marque ? "Photo analysée ✓" : "Photo analysée ✓ (marque non identifiable)");
  } catch (e) {
    toast(e.message == "pas_un_article" ? "Je ne vois pas d'article sur cette photo" : "Analyse indisponible, remplis à la main");
  }
  box.classList.remove("scanning");
}
async function write(a) {
  if (!API) return null;
  try {
    const r = await post("/write", {...a, details: seen, seed: Math.floor(Math.random() * 1e6)});
    const t = (r.titres || []).filter(x => typeof x == "string" && x.trim()).slice(0, 3);
    if (!t.length || !r.description) throw new Error("vide");
    while (t.length < 3) t.push(t[0]);
    const tags = a.plat == "Vinted" && r.hashtags && r.hashtags.length ? "\n\n" + r.hashtags.slice(0, 8).map(h => "#" + slug(h)).join(" ") : "";
    return {titres: t, description: r.description.trim() + tags};
  } catch (e) { toast("IA indisponible : rédaction par modèles locaux"); return null; }
}
form.addEventListener("input", e => e.target.classList.remove("auto"));

$("#cat").innerHTML = Object.keys(CATS).map(c => `<option>${c}</option>`).join("");
chips("#etat", "etat", Object.keys(ST), 2);
chips("#plat", "plat", ["Vinted", "Leboncoin", "Autre"], 0);

$("#photo").onchange = e => { const f = e.target.files[0]; setImg(f); $("#seen").hidden = true; seen = []; analyze(f); };

form.onsubmit = async e => {
  e.preventDefault();
  ad = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
  if (!ad.nom) return form.nom.focus();
  ad.nom = cap(ad.nom); pr = prices(ad); ti = 0; pi = 1;
  const btn = form.querySelector(".btn.full");
  btn.disabled = true; btn.textContent = API ? "Rédaction en cours…" : "Génération…";
  ai = await write(ad);
  btn.disabled = false; btn.textContent = "Générer mon annonce";
  render(); res.hidden = false; res.scrollIntoView({behavior: "smooth"});
};

$("#retitle").onclick = () => { ti++; $("#outTitle").value = titles(ad)[ti % 3]; };

$("#prices").onclick = e => {
  const b = e.target.closest("button");
  if (b) { pi = $$("#prices button").indexOf(b); showPrice(); }
};

const copy = async t => {
  try { await navigator.clipboard.writeText(t); }
  catch {
    const a = document.createElement("textarea");
    a.value = t; document.body.append(a); a.select(); a.setSelectionRange(0, t.length);
    document.execCommand("copy"); a.remove();
  }
};
$("#copy").onclick = async () => { await copy(`${$("#outTitle").value}\n\n${$("#outDesc").value}\n\nPrix : ${pr[pi]} €`); toast("Annonce copiée ✓"); };
$$(".cp").forEach(b => b.onclick = async () => { await copy($(b.dataset.t).value); toast(b.dataset.m + " copié ✓"); });

$("#reset").onclick = () => {
  form.reset(); setImg(); res.hidden = true; ai = null; seen = []; $("#seen").hidden = true; $$(".auto").forEach(x => x.classList.remove("auto"));
  $("#creer").scrollIntoView({behavior: "smooth"});
};

$("#redesc").onclick = async () => {
  const b = $("#redesc"); b.disabled = true;
  const r = await write(ad);
  b.disabled = false;
  ai = r; ti = 0;
  $("#outTitle").value = titles(ad)[0];
  $("#outDesc").value = r ? r.description : desc(ad);
};
