import dinos from './dinos.js';

const $ = id => document.getElementById(id);
const kies = lijst => lijst[Math.floor(Math.random() * lijst.length)];
const bewaar = (sleutel, waarde) => { try { localStorage.setItem(sleutel, waarde); } catch { /* mag mislukken */ } };
function opnieuw(el, klasse) { el.classList.remove(klasse); void el.offsetWidth; el.classList.add(klasse); }

// ═══════════════════════════════
//  LEEFTIJD: telt vanzelf door
// ═══════════════════════════════
const vandaag = new Date();
const alGeweest = vandaag.getMonth() > 0 || vandaag.getDate() >= 24;
$('leeftijd').textContent = vandaag.getFullYear() - 2020 - (alGeweest ? 0 : 1);

// ═══════════════════════════════
//  ELEMENT KIEZEN: hele site verandert
// ═══════════════════════════════
const KLEUR = { vuur: '#160303', water: '#011022', aarde: '#120d03', wind: '#0c131b' };
function zetElement(naam) {
  document.documentElement.dataset.element = naam;
  document.querySelector('meta[name="theme-color"]').content = KLEUR[naam];
  for (const w of document.querySelectorAll('.wereld')) {
    const dit = w.dataset.wereld === naam;
    if (dit) w.style.backgroundImage = `url(beeld/wereld-${naam}.webp)`;
    w.style.opacity = dit ? 1 : 0;
  }
  for (const k of document.querySelectorAll('[data-kies]')) k.setAttribute('aria-pressed', k.dataset.kies === naam);
}
for (const k of document.querySelectorAll('[data-kies]')) {
  k.addEventListener('click', () => { zetElement(k.dataset.kies); bewaar('jake-element', k.dataset.kies); });
}
zetElement(document.documentElement.dataset.element);

for (let i = 0; i < 18; i++) {
  const d = document.createElement('i');
  d.style.cssText = `--x:${Math.random() * 100}%;--t:${7 + Math.random() * 8}s;--d:-${Math.random() * 15}s;--m:${8 + Math.random() * 22}px`;
  $('deeltjes').append(d);
}

// ═══════════════════════════════
//  DE DRAAK PRAAT TERUG
// ═══════════════════════════════
const praatjes = {
  vuur: ['Pas op, ik moet niezen. HATSJOE! Oeps, vuur.', 'Heb je marshmallows bij je?', 'Lekker warm hier, hè?'],
  water: ['Blub blub blub!', 'Mijn linkervleugel is altijd nat.', 'Wie het laatst in zee is, is een zeekomkommer!'],
  aarde: ['Er groeit mos op mijn rug. Kietelt!', 'Ik ben niet oud, ik ben een rots.', 'Kristallen poetsen duurt uren.'],
  wind: ['Woesjjjj!', 'Hou je pet vast!', 'Dat was de wind. Echt waar. Geen scheet.'],
};
let brulTijd, laatste;
$('draak').addEventListener('click', () => {
  let p; do { p = kies(praatjes[document.documentElement.dataset.element]); } while (p === laatste);
  laatste = p;
  $('brul').textContent = p;
  $('brul').classList.add('aan');
  opnieuw($('draak'), 'brult');
  clearTimeout(brulTijd);
  brulTijd = setTimeout(() => $('brul').classList.remove('aan'), 3000);
});
$('draak').addEventListener('animationend', () => $('draak').classList.remove('brult'));

// ═══════════════════════════════
//  SMELTKROES: wezens uit de Elementen-game
// ═══════════════════════════════
const NAAM = { fire: 'Vuur', water: 'Water', earth: 'Aarde', air: 'Wind' };
const VOLGORDE = Object.keys(NAAM);
const WEZENS = {
  'fire-fire': ['Vonkie', 'Vlammetje', 'Heethoofd', 'Vuurvreter', 'Vuurdraak', 'Vlammenkoning'],
  'water-water': ['Druppie', 'Plonsje', 'Spetterbaas', 'Golfridder', 'Vloedmonster', 'Oceaankoning'],
  'earth-earth': ['Kiezeltje', 'Keibonk', 'Rotsblok', 'Rotsreus', 'Bergtrol', 'Aardkolos'],
  'air-air': ['Briesje', 'Windje', 'Wervelwind', 'Stormjager', 'Orkaan', 'Hemelheerser'],
  'fire-water': ['Pufje', 'Stoompluim', 'Geiser', 'Stoomgeest', 'Stoomtitan', 'Stoomkolos'],
  'fire-earth': ['Vonkkei', 'Gloeisteen', 'Lavasteen', 'Lavastroom', 'Vulkaan', 'Vulkaankoning'],
  'fire-air': ['Warmbriesje', 'Vlamveeg', 'Vuurwervel', 'Vlamgeest', 'Vuurstorm', 'Vlammenfeniks'],
  'water-earth': ['Zaadje', 'Spruitje', 'Boompje', 'Boomstam', 'Woudwachter', 'Wereldboom'],
  'water-air': ['Nevelpluis', 'Mistje', 'Nevel', 'Mistgeest', 'Nevelsluier', 'Mistheerser'],
  'earth-air': ['Stofje', 'Zandwervel', 'Zandstorm', 'Stofduivel', 'Woestijnstorm', 'Zandkoning'],
};
const TOTAAL = Object.keys(WEZENS).length * 6;
function plaatje(paar, vorm) {
  const [a, b] = paar.split('-');
  if (a === b) return `/elementengame/art/${vorm ? `levels/${a}-${['', '2', '3', 't3', 't4', 't5'][vorm]}` : a}.png`;
  return `/elementengame/art/combo/${paar}${['', '-3', '-4', '-t3', '-t4', '-t5'][vorm]}.png`;
}

let ontdekt = new Set();
try { ontdekt = new Set(JSON.parse(localStorage.getItem('jake-wezens')) || []); } catch { /* dan leeg beginnen */ }
let eerste = null, paar = null, vorm = 0;

function toonOntdekt() {
  $('ontdekt').textContent = ontdekt.size >= TOTAAL
    ? `Alle ${TOTAAL} wezens ontdekt! Jij bent ook een Elementenkoning!`
    : `Jij hebt ${ontdekt.size} van de ${TOTAAL} wezens ontdekt`;
}
function toonWezen() {
  const [a, b] = paar.split('-');
  const img = $('wezen');
  img.src = plaatje(paar, vorm);
  img.alt = WEZENS[paar][vorm];
  img.classList.remove('verborgen');
  $('vraagteken').classList.add('verborgen');
  opnieuw(img, 'plof');
  $('recept').textContent = `${NAAM[a]} + ${NAAM[b]}`;
  $('wezen-naam').textContent = WEZENS[paar][vorm];
  $('sterren').innerHTML = WEZENS[paar].map((_, i) => `<i class="${i <= vorm ? 'vol' : ''}"></i>`).join('');
  $('sterker').disabled = vorm === 5;
  $('sterker').textContent = vorm === 5 ? 'Sterkste vorm!' : 'Maak sterker!';
  ontdekt.add(`${paar}-${vorm}`);
  bewaar('jake-wezens', JSON.stringify([...ontdekt]));
  toonOntdekt();
}
const smeltknoppen = [...document.querySelectorAll('[data-smelt]')];
for (const k of smeltknoppen) {
  k.addEventListener('click', () => {
    const el = k.dataset.smelt;
    if (!eerste) {
      eerste = el;
      for (const s of smeltknoppen) s.classList.toggle('gekozen', s === k);
      $('recept').textContent = `${NAAM[el]} + ... kies er nog een`;
      return;
    }
    k.classList.add('gekozen');
    paar = [eerste, el].sort((x, y) => VOLGORDE.indexOf(x) - VOLGORDE.indexOf(y)).join('-');
    eerste = null;
    vorm = 0;
    toonWezen();
  });
}
$('sterker').addEventListener('click', () => { if (paar && vorm < 5) { vorm++; toonWezen(); } });
toonOntdekt();

// ═══════════════════════════════
//  FILM: grote startknop
// ═══════════════════════════════
const video = document.querySelector('.scherm video');
const start = document.querySelector('.start');
start.addEventListener('click', () => { video.play(); video.focus(); });
video.addEventListener('play', () => start.classList.add('verborgen'));
video.addEventListener('ended', () => { video.load(); start.classList.remove('verborgen'); });

// ═══════════════════════════════
//  DINO VAN DE DAG
// ═══════════════════════════════
const DIEET = { carnivoor: 'Vleeseter', herbivoor: 'Planteneter', omnivoor: 'Alleseter' };
const dagVanHetJaar = Math.floor((vandaag - new Date(vandaag.getFullYear(), 0, 0)) / 86400000);
let huidigIndex = dagVanHetJaar % dinos.length;

// Levensechte reconstructie uit de Wikimedia Commons categorie
// "X life restorations": altijd tekeningen, nooit skeletten
async function haalReconstructieOp(wikipedia) {
  const categorie = `${wikipedia} life restorations`;
  try {
    const url =
      `https://commons.wikimedia.org/w/api.php` +
      `?action=query` +
      `&generator=categorymembers` +
      `&gcmtitle=${encodeURIComponent('Category:' + categorie)}` +
      `&gcmtype=file` +
      `&gcmlimit=1` +
      `&prop=imageinfo` +
      `&iiprop=url` +
      `&iiurlwidth=500` +
      `&format=json` +
      `&origin=*`;
    const resp = await fetch(url);
    const data = await resp.json();
    const pages = data.query?.pages;
    if (!pages) return null;
    const eerste = Object.values(pages)[0];
    return eerste?.imageinfo?.[0]?.thumburl ?? null;
  } catch {
    return null;
  }
}

async function toonDino(index) {
  const dino = dinos[index];
  $('dino-naam').textContent = dino.naam;
  $('dino-feit').textContent = dino.feit;
  $('dino-emoji').textContent = dino.emoji;
  $('dieet-badge').className = `dieet ${dino.dieet}`;
  $('dieet-badge').textContent = DIEET[dino.dieet];

  const img = $('dino-afbeelding');
  img.classList.add('verborgen');
  $('dino-emoji').classList.remove('verborgen');
  const url = await haalReconstructieOp(dino.wikipedia);
  if (!url || index !== huidigIndex) return; // intussen al doorgeklikt
  img.onload = () => {
    if (index !== huidigIndex) return;
    $('dino-emoji').classList.add('verborgen');
    img.classList.remove('verborgen');
  };
  img.src = url;
  img.alt = dino.naam;
}

// Voorlezen met de stem van de browser (gratis)
$('spreek-knop').addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return;
  const bezig = speechSynthesis.speaking;
  speechSynthesis.cancel();
  if (bezig) return;
  const u = new SpeechSynthesisUtterance(`${$('dino-naam').textContent}. ${$('dino-feit').textContent}`);
  u.lang = 'nl-NL';
  u.rate = 0.85;
  u.onstart = () => { $('spreek-knop').textContent = 'Stop'; };
  u.onend = u.onerror = () => { $('spreek-knop').textContent = 'Lees voor'; };
  speechSynthesis.speak(u);
});

$('nog-een-knop').addEventListener('click', () => {
  let nieuw;
  do { nieuw = Math.floor(Math.random() * dinos.length); } while (nieuw === huidigIndex);
  huidigIndex = nieuw;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  toonDino(nieuw);
  opnieuw($('koningsdino'), 'lacht');
});

toonDino(huidigIndex);
