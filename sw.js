// ---------------------------------------------------------------------------
// EDIT — service worker : réseau d'abord, copie complète pour le hors ligne
// ---------------------------------------------------------------------------
// En ligne, rien ne change : chaque fichier repasse par le réseau (no-store),
// le site n'est jamais périmé. Mais le worker garde aussi une COPIE COMPLÈTE du
// site — modules, styles, polices, toutes les cartes —, téléchargée dès son
// installation : sur iPhone ou iPad, l'application posée sur l'écran d'accueil
// s'ouvre alors sans connexion, cartes comprises, même celles qu'on n'a jamais
// affichées.
//
// La liste FICHIERS est écrite par outils/versionner.mjs, avec l'empreinte de
// chaque fichier. À chaque publication, le nouveau worker reprend de l'ancienne
// copie les fichiers inchangés et ne télécharge que ceux qui ont bougé.
//
// Le mode en ligne (Supabase) reste, lui, affaire de réseau : les requêtes vers
// d'autres sites ne passent pas par ici.

const CACHE = 'edit-4.1.29';

// <fichiers> — écrit par outils/versionner.mjs, ne pas modifier à la main
const FICHIERS = {
  "index.html": 'e3b30faf93d6',
  "version.json": '818a58d4a562',
  "materiel.json": '46dce87a6966',
  "manifest.webmanifest": 'b390d6be3be6',
  "css/styles.css": '2e76da91c2d3',
  "js/ai.js": '68c8dba60b07',
  "js/anim.js": '9213dca48d2c',
  "js/app.js": '9c334b233ca1',
  "js/cards.js": '1074aca612bc',
  "js/config.js": '2f3a449f09f6',
  "js/data.js": 'a391b88cb116',
  "js/engine.js": '604482cbbed7',
  "js/icons.js": '93b1d4c5b2cf',
  "js/lab.js": '152c2d6e57d8',
  "js/livret.js": 'a7af6b190276',
  "js/melange.js": '647370d21612',
  "js/net/config.js": '0b513e093f66',
  "js/net/local.js": 'deaf5554fd28',
  "js/net/protocole.js": '912d0b93f067',
  "js/net/salon.js": '2f75d8b2adcc',
  "js/net/supabase.js": '5113fef42eeb',
  "js/partage.js": 'd6af10b82a09',
  "js/publie.js": '62d2ee36aeee',
  "js/regles.js": 'd65f78d4734d',
  "js/scoring.js": '2a69005f18bb',
  "js/version.js": 'a50706dacdb5',
  "js/visuels.js": '67c8898d7d9d',
  "assets/aides/EFFETS.webp": 'eb4b46b33e27',
  "assets/aides/ICONES.webp": '3ca10a993ed4',
  "assets/aides/SCORE.webp": 'c873580125a9',
  "assets/icones/ALLIE.webp": '61387f0be2e2',
  "assets/icones/ARME.webp": '927995a0af75',
  "assets/icones/ENNEMI.webp": 'c1cd5da36c6d',
  "assets/icones/HEROINE.webp": '57b144996ea3',
  "assets/icones/MORT.webp": 'b33b171878a7',
  "assets/icones/OBJET.webp": '07a3e8237dda',
  "assets/icones/VEHICULE.webp": '3d8f9e130252',
  "assets/marque/edit.webp": 'cc5235fe1b30',
  "assets/marque/icone-180.png": '1af9525ff981',
  "assets/marque/icone-192.png": 'ed931ff6423f',
  "assets/marque/icone-512.png": '5eb8d435a850',
  "assets/marque/icone-masque-512.png": '712304ce8344',
  "assets/polices/bangers-latin-400-normal.woff2": '04f54ff42ea2',
  "assets/polices/fira-sans-condensed-latin-600-normal.woff2": 'd88604c4fe46',
  "assets/polices/fira-sans-condensed-latin-800-italic.woff2": 'a066028ba823',
  "assets/polices/fira-sans-condensed-latin-800-normal.woff2": '9ea172520996',
  "assets/polices/fira-sans-latin-400-italic.woff2": '455e296f048c',
  "assets/polices/fira-sans-latin-400-normal.woff2": '3e38d8c01fe9',
  "assets/polices/fira-sans-latin-500-normal.woff2": '88d3e420adee',
  "assets/polices/fira-sans-latin-700-normal.woff2": 'c753d7153cac',
  "assets/polices/fira-sans-latin-800-normal.woff2": '002044490316',
  "assets/s41/DOS.webp": '15cea19ad5e0',
  "assets/s41/GP00.webp": 'bdb9e959de30',
  "assets/s41/GP01.webp": 'a135d4e1ebd4',
  "assets/s41/GP02.webp": 'f304db9fef5f',
  "assets/s41/GP03.webp": 'fc990f7eb089',
  "assets/s41/GP04.webp": '40a555f6d067',
  "assets/s41/GP05.webp": 'bc1cdc448023',
  "assets/s41/GP06.webp": '140c84d1a143',
  "assets/s41/GP07.webp": 'c4c47269631c',
  "assets/s41/GP08.webp": '3146c885e88a',
  "assets/s41/GP09.webp": '608754dd8a6d',
  "assets/s41/GP10.webp": 'e59c6192e31f',
  "assets/s41/GP100.webp": '76f229034a40',
  "assets/s41/GP101.webp": 'b1a7ee9f5c51',
  "assets/s41/GP102.webp": 'dabfe4a510d7',
  "assets/s41/GP11.webp": 'f35088e6e6f9',
  "assets/s41/GP12.webp": '6d472b054af3',
  "assets/s41/GP13.webp": 'af5b33a54d3a',
  "assets/s41/GP14.webp": '032e437f8513',
  "assets/s41/GP15.webp": '8d6eeeb84477',
  "assets/s41/GP16.webp": '61f961d22aec',
  "assets/s41/GP17.webp": 'f8cedf954428',
  "assets/s41/GP20.webp": 'e1a8c4cdc1a0',
  "assets/s41/GP21.webp": 'f6ef30025458',
  "assets/s41/GP22.webp": '4f1c63ba74c8',
  "assets/s41/GP23.webp": '56cee2530f50',
  "assets/s41/GP24.webp": 'be91680b816c',
  "assets/s41/GP25.webp": '37f37912332f',
  "assets/s41/GP26.webp": '4fd43669baf0',
  "assets/s41/GP30.webp": 'cbb5c3c81d3f',
  "assets/s41/GP31.webp": '916418353054',
  "assets/s41/GP32.webp": '17be609f4957',
  "assets/s41/GP33.webp": '0c2117f278ef',
  "assets/s41/GP34.webp": '1f8ad488f1e4',
  "assets/s41/GP35.webp": '971eec57694b',
  "assets/s41/GP36.webp": '5110ede6746f',
  "assets/s41/GP40.webp": '46a2f4aa0cb5',
  "assets/s41/GP41.webp": '70ab939c42b3',
  "assets/s41/GP42.webp": '140dca09f063',
  "assets/s41/GP43.webp": '86e36d024517',
  "assets/s41/GP44.webp": '1c27df36ae9b',
  "assets/s41/GP45.webp": '2cbc5d46aca0',
  "assets/s41/GP46.webp": '9c622d3de68a',
  "assets/s41/GP50.webp": '2c00ee43d348',
  "assets/s41/GP51.webp": '80dbdecb4ab3',
  "assets/s41/GP52.webp": '647b7b9235cf',
  "assets/s41/GP53.webp": '3b518b8f99bd',
  "assets/s41/GP54.webp": 'fe17ade3a426',
  "assets/s41/GP55.webp": '7cefff7bf753',
  "assets/s41/GP56.webp": 'e1b65509aa15',
  "assets/s41/GP57.webp": '93c67322fa2f',
  "assets/s41/GP60.webp": '3d5a7e42a341',
  "assets/s41/GP61.webp": '6de1e3c6d239',
  "assets/s41/GP62.webp": '872ccbb4ac0c',
  "assets/s41/GP63.webp": 'c648ade728eb',
  "assets/s41/GP64.webp": '26c1d2a2e3ec',
  "assets/s41/GP65.webp": '51ef6ba9bd3e',
  "assets/s41/GP66.webp": '362c1a5f7d53',
  "assets/s41/GP67.webp": '2583ba517f97',
  "assets/s41/L1.webp": '615500857ae8',
  "assets/s41/L10.webp": 'c03ad8a2c032',
  "assets/s41/L11.webp": 'c56de631fbe8',
  "assets/s41/L12.webp": '70a04951933c',
  "assets/s41/L13.webp": '257cc1f78436',
  "assets/s41/L14.webp": '885f8a69a932',
  "assets/s41/L15.webp": '035453093322',
  "assets/s41/L16.webp": '0620bc25519e',
  "assets/s41/L17.webp": '05ff95df182e',
  "assets/s41/L18.webp": '577740995f00',
  "assets/s41/L19.webp": '0b1090bd5c98',
  "assets/s41/L2.webp": '2dc98d098386',
  "assets/s41/L20.webp": 'c4c9627a7f55',
  "assets/s41/L21.webp": '5000592a4520',
  "assets/s41/L22.webp": 'd4b9ce966944',
  "assets/s41/L3.webp": '822fe657417c',
  "assets/s41/L4.webp": 'c8c5d5e13eca',
  "assets/s41/L5.webp": '6d498d7a20df',
  "assets/s41/L6.webp": '426201107550',
  "assets/s41/L7.webp": '0ce065024b01',
  "assets/s41/L8.webp": '3b993b1a83f5',
  "assets/s41/L9.webp": '0cd3250f73f4',
  "assets/s41/illus/GP00.webp": 'ddcfa67cca06',
  "assets/s41/illus/GP01.webp": 'fc4abfd836b5',
  "assets/s41/illus/GP02.webp": 'd61b81cdcb7b',
  "assets/s41/illus/GP03.webp": 'e8e3cd6bd97e',
  "assets/s41/illus/GP04.webp": '0a7f78d2d034',
  "assets/s41/illus/GP05.webp": '078a516eba01',
  "assets/s41/illus/GP06.webp": '75348c7845e3',
  "assets/s41/illus/GP07.webp": 'b08218384cd2',
  "assets/s41/illus/GP08.webp": 'f8623ee50c8d',
  "assets/s41/illus/GP09.webp": '0250302abd67',
  "assets/s41/illus/GP10.webp": '1273437a02e3',
  "assets/s41/illus/GP100.webp": '16bd55bccafa',
  "assets/s41/illus/GP101.webp": '520b0bff8a24',
  "assets/s41/illus/GP102.webp": '928890b397bb',
  "assets/s41/illus/GP11.webp": '4ce0fca89484',
  "assets/s41/illus/GP12.webp": '7fbb6e66328b',
  "assets/s41/illus/GP13.webp": '25a47a76e8ac',
  "assets/s41/illus/GP14.webp": '3e08d991d980',
  "assets/s41/illus/GP15.webp": '6c73a665df42',
  "assets/s41/illus/GP16.webp": 'b4d6e3b28102',
  "assets/s41/illus/GP17.webp": '527f9519af3d',
  "assets/s41/illus/GP20.webp": 'e1e7016e44c9',
  "assets/s41/illus/GP21.webp": 'a2a6a4421fde',
  "assets/s41/illus/GP22.webp": 'd47daa646b04',
  "assets/s41/illus/GP23.webp": 'fd8d878d4196',
  "assets/s41/illus/GP24.webp": 'eb41b8fd3362',
  "assets/s41/illus/GP25.webp": 'cddcc39f0d64',
  "assets/s41/illus/GP26.webp": '816c34e1b000',
  "assets/s41/illus/GP30.webp": 'a1df17df12ee',
  "assets/s41/illus/GP31.webp": 'daf13c6bf7b9',
  "assets/s41/illus/GP32.webp": '2ca3f9c115bf',
  "assets/s41/illus/GP33.webp": 'e76d5e9ad0e1',
  "assets/s41/illus/GP34.webp": '48706cfbe4ce',
  "assets/s41/illus/GP35.webp": '016ddf7d89e6',
  "assets/s41/illus/GP36.webp": '86e11db5fb1b',
  "assets/s41/illus/GP40.webp": '14aa6c08a590',
  "assets/s41/illus/GP41.webp": 'a2a6a4421fde',
  "assets/s41/illus/GP42.webp": 'cce8b16c0cab',
  "assets/s41/illus/GP43.webp": '1e398120eef8',
  "assets/s41/illus/GP44.webp": '2a186a9df5e9',
  "assets/s41/illus/GP45.webp": '85b58ef88796',
  "assets/s41/illus/GP46.webp": '9cc0e4434b6e',
  "assets/s41/illus/GP50.webp": '7b267aad444a',
  "assets/s41/illus/GP51.webp": '1ff845136f0f',
  "assets/s41/illus/GP52.webp": 'c2147437c769',
  "assets/s41/illus/GP53.webp": '55a64f39a6de',
  "assets/s41/illus/GP54.webp": '977b11f63b5b',
  "assets/s41/illus/GP55.webp": '5e948f8c2944',
  "assets/s41/illus/GP56.webp": 'd27a93600eac',
  "assets/s41/illus/GP57.webp": 'eb6684213bd4',
  "assets/s41/illus/GP60.webp": '96dc75ea8bfa',
  "assets/s41/illus/GP61.webp": '3ab7f90382ae',
  "assets/s41/illus/GP62.webp": '7869ca9eb255',
  "assets/s41/illus/GP63.webp": '2dad99baaeaf',
  "assets/s41/illus/GP64.webp": '704f86a35676',
  "assets/s41/illus/GP65.webp": 'e485a40c725e',
  "assets/s41/illus/GP66.webp": '70a9a752e167',
  "assets/s41/illus/GP67.webp": '4121c7f9dcc6',
  "assets/s41/illus/L1.webp": 'ddc3eefeac78',
  "assets/s41/illus/L10.webp": 'b9e852dabf69',
  "assets/s41/illus/L11.webp": '1b913bf298e3',
  "assets/s41/illus/L12.webp": '88d2565dfa25',
  "assets/s41/illus/L13.webp": '0204c5a7e482',
  "assets/s41/illus/L14.webp": '192f26511cde',
  "assets/s41/illus/L15.webp": '5f8cb5c1c425',
  "assets/s41/illus/L16.webp": 'a64a53ea9151',
  "assets/s41/illus/L17.webp": '871565488abd',
  "assets/s41/illus/L18.webp": '4839b49f03a3',
  "assets/s41/illus/L19.webp": 'cea315599738',
  "assets/s41/illus/L2.webp": '57b8dd5bb275',
  "assets/s41/illus/L20.webp": 'fdb223c95d08',
  "assets/s41/illus/L21.webp": '0d4136fd27e5',
  "assets/s41/illus/L22.webp": 'bed9715ac481',
  "assets/s41/illus/L3.webp": '7a966541ed3d',
  "assets/s41/illus/L4.webp": '4df0463faf09',
  "assets/s41/illus/L5.webp": '9cc5720d087c',
  "assets/s41/illus/L6.webp": '1e7fc61ea617',
  "assets/s41/illus/L7.webp": 'd4126fc388eb',
  "assets/s41/illus/L8.webp": '868b32bed692',
  "assets/s41/illus/L9.webp": 'f70d4466ebbc',
};
// </fichiers>

// Au-delà de ce délai, une réponse du réseau qui traîne cède la place à la
// copie : une borne Wi-Fi sans Internet ne doit pas figer l'application.
const DELAI = 4000;
// La marque d'une copie complète, posée en dernier.
const COMPLET = '__complet__';
const ENTETE = 'x-edit-empreinte';
// Au-delà de ce nombre de fichiers à télécharger, la page affiche la progression.
const SEUIL_AFFICHE = 15;

const BASE = new URL('./', self.location).pathname;

/** Le chemin d'un fichier du site, sans requête : « js/app.js », « index.html ». */
function cheminDe(url) {
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return null;
  const p = decodeURIComponent(url.pathname.slice(BASE.length));
  return p === '' ? 'index.html' : p;
}

async function annoncer(message) {
  const fenetres = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const f of fenetres) f.postMessage({ type: 'edit-copie', version: CACHE.slice(5), ...message });
}

// --- Installation : la copie complète ------------------------------------------

async function copier() {
  const neuf = await caches.open(CACHE);
  const anciens = [];
  for (const k of await caches.keys()) {
    if (k !== CACHE && k.startsWith('edit-')) anciens.push(await caches.open(k));
  }
  // Un fichier déjà là avec la bonne empreinte — dans la copie précédente, ou
  // dans celle-ci si une installation interrompue reprend — n'est pas
  // retéléchargé.
  const aTelecharger = [];
  for (const [chemin, empreinte] of Object.entries(FICHIERS)) {
    const ici = await neuf.match(chemin);
    if (ici && ici.headers.get(ENTETE) === empreinte) continue;
    let repris = false;
    for (const c of anciens) {
      const r = await c.match(chemin);
      if (r && r.headers.get(ENTETE) === empreinte) { await neuf.put(chemin, r); repris = true; break; }
    }
    if (!repris) aTelecharger.push([chemin, empreinte]);
  }

  const total = aTelecharger.length;
  const affiche = total >= SEUIL_AFFICHE;
  let fait = 0;
  if (affiche) await annoncer({ fait, total });
  // Six téléchargements à la fois. L'empreinte en requête contourne les caches
  // intermédiaires : on reçoit bien le fichier de cette version.
  const file = aTelecharger.slice();
  const ouvrier = async () => {
    while (file.length) {
      const [chemin, empreinte] = file.shift();
      const r = await fetch(`${chemin}?empreinte=${empreinte}`, { cache: 'no-store' });
      // Un fichier absent (404) ne bloque pas la copie : il manquera, c'est tout.
      if (r.ok) {
        const entetes = new Headers(r.headers);
        entetes.set(ENTETE, empreinte);
        await neuf.put(chemin, new Response(await r.blob(),
          { status: r.status, statusText: r.statusText, headers: entetes }));
      }
      fait++;
      if (affiche && (fait % 8 === 0 || fait === total)) await annoncer({ fait, total });
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, total) }, ouvrier));
  await neuf.put(COMPLET, new Response(CACHE));
  if (affiche) await annoncer({ fait: total, total, fini: true });
}

self.addEventListener('install', (e) => {
  // La nouvelle version prend la main sans attendre — en ligne, tout vient du
  // réseau de toute façon.
  self.skipWaiting();
  e.waitUntil(copier());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const cles = await caches.keys();
    await Promise.all(cles.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

// --- Les requêtes ----------------------------------------------------------------

/** La réponse du réseau, ou null si elle n'est pas venue à temps. */
function aTemps(promesse, ms) {
  promesse.catch(() => {});
  return Promise.race([promesse, new Promise((r) => setTimeout(() => r(null), ms))]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const chemin = cheminDe(url);

  e.respondWith((async () => {
    // La copie de ce fichier, requête ignorée : `js/app.js?v=4.1.28` est
    // `js/app.js`, `version.json?t=…` est `version.json`.
    const copie = chemin ? await (await caches.open(CACHE)).match(chemin) : undefined;
    try {
      // no-store : on ignore le cache HTTP du navigateur et on revalide
      // auprès du serveur — c'est lui qui décide de la version servie.
      const reseau = fetch(req, { cache: 'no-store' });
      const frais = copie ? await aTemps(reseau, DELAI) : await reseau;
      if (frais && (frais.ok || !copie)) return frais;
    } catch { /* hors ligne */ }
    if (copie) return copie;
    return new Response('Hors ligne', { status: 503, statusText: 'Hors ligne' });
  })());
});
