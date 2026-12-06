// VENDSY : génération par modèles et règles locales (aucune IA, aucun envoi de données)
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

// Prix de base (état "bon") par catégorie, en euros
const CATS = {"Vêtements femme":14,"Vêtements homme":14,"Vêtements enfant":8,"Chaussures":22,"Sacs & accessoires":18,"Électronique":60,"Maison & déco":15,"Jeux & jouets":10,"Livres & médias":5,"Sport & loisirs":20,"Beauté":10,"Autre":12};

// État : [coefficient de prix, phrase de description]
const ST = {
  "Neuf avec étiquette":[1.7,"Article neuf, jamais porté ni utilisé, avec son étiquette."],
  "Neuf sans étiquette":[1.45,"Article neuf, jamais porté ni utilisé, sans étiquette."],
  "Très bon état":[1.15,"Article en très bon état, très peu utilisé, sans défaut notable."],
  "Bon état":[.9,"Article en bon état, avec de légères traces d'usage normal."],
  "État correct":[.65,"Article en état correct : des signes d'usure sont visibles, voir les photos."]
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
const prices = a => [.8, 1, 1.25].map(m => nice(CATS[a.cat] * tier(a.marque) * ST[a.etat][0] * m));

const titles = a => {
  const T = a.taille && "Taille " + a.taille, j = (x, s) => x.filter(Boolean).join(s);
  const nb = j([a.nom, a.marque], " ");
  return [
    j([nb, a.couleur, T, a.etat], " – "),
    j([a.marque, a.nom, a.couleur, T], " ") + " | " + a.etat,
    a.etat + " : " + j([nb, a.couleur, T], ", ")
  ];
};

const desc = a => {
  const V = a.plat == "Vinted", L = a.plat == "Leboncoin";
  const rows = [["Marque", a.marque], ["Catégorie", a.cat], ["Taille", a.taille], ["Couleur", a.couleur], ["État", a.etat]]
    .filter(r => r[1]).map(r => `• ${r[0]} : ${r[1]}`).join("\n");
  const tags = V ? "\n\n" + [a.marque, a.couleur, a.cat].filter(Boolean).map(x => "#" + slug(x)).join(" ") : "";
  const ask = L ? "N'hésitez pas à me contacter pour toute question." : "Une question ? N'hésite pas à m'écrire !";
  const end = V ? "Envoi rapide et soigné, remise en main propre possible. -10 % dès 2 articles achetés 💜"
    : L ? "Remise en main propre privilégiée (paiement en espèces). Envoi possible sur demande."
    : "Envoi rapide et soigné, ou remise en main propre selon ce qui t'arrange.";
  return `${V ? "Bonjour 😊" : "Bonjour,"} je mets en vente : ${a.nom}${a.marque ? " – " + a.marque : ""}.\n\n${ST[a.etat][1]}\n\nCaractéristiques :\n${rows}\n\nLes photos font partie de la description. ${ask}\n\n${end}${tags}`;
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
const showPrice = () => $$("#prices button").forEach((b, i) => b.classList.toggle("on", i == pi));
const render = () => {
  $("#outTitle").value = titles(ad)[ti % 3];
  $("#outDesc").value = desc(ad);
  $("#prices").innerHTML = ["Vente rapide", "Conseillé", "Ambitieux"].map((l, i) =>
    `<button type="button"><small>${l}</small><b>${pr[i]} €</b></button>`).join("");
  showPrice();
};

$("#cat").innerHTML = Object.keys(CATS).map(c => `<option>${c}</option>`).join("");
chips("#etat", "etat", Object.keys(ST), 2);
chips("#plat", "plat", ["Vinted", "Leboncoin", "Autre"], 0);

$("#photo").onchange = e => setImg(e.target.files[0]);

form.onsubmit = e => {
  e.preventDefault();
  ad = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
  if (!ad.nom) return form.nom.focus();
  ad.nom = cap(ad.nom); pr = prices(ad); ti = 0; pi = 1;
  render(); res.hidden = false; res.scrollIntoView({behavior: "smooth"});
};

$("#retitle").onclick = () => { ti++; $("#outTitle").value = titles(ad)[ti % 3]; };

$("#prices").onclick = e => {
  const b = e.target.closest("button");
  if (b) { pi = $$("#prices button").indexOf(b); showPrice(); }
};

$("#copy").onclick = async () => {
  const t = `${$("#outTitle").value}\n\n${$("#outDesc").value}\n\nPrix : ${pr[pi]} €`;
  try { await navigator.clipboard.writeText(t); }
  catch {
    const a = document.createElement("textarea");
    a.value = t; document.body.append(a); a.select(); a.setSelectionRange(0, t.length);
    document.execCommand("copy"); a.remove();
  }
  toast("Annonce copiée ✓");
};

$("#reset").onclick = () => {
  form.reset(); setImg(); res.hidden = true;
  $("#creer").scrollIntoView({behavior: "smooth"});
};
