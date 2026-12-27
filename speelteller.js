/* Speelteller: houdt bij hoe vaak en hoe lang er gespeeld wordt, zodat papa kan zien welk spel
 * de jongens echt opzoeken. Geen cookies, geen namen van buiten de familie, geen inhoud van het
 * spel: alleen welk spel, wie (als het spel dat weet), wanneer en hoeveel seconden.
 *
 * Gebruik:  <script src="https://jakevanpelt.com/speelteller.js" data-spel="planeten" defer></script>
 * Het spel mag later zeggen wie er speelt:  window.speelteller?.wie('jake')
 * Een spel kan het tellen ook uitzetten (bv. een bezoeker op de kijkpagina):  window.speelteller?.uit()
 *
 * Er telt alleen tijd mee als de pagina in beeld is en er de laatste 10 minuten iets is aangeraakt
 * of de pagina net open ging. Een tablet die blijft liggen telt dus niet de hele nacht door.
 */
(function () {
  if (window.speelteller) return;
  var tag = document.currentScript;
  var spel = (tag && tag.getAttribute('data-spel')) || 'onbekend';
  var ADRES = 'https://jakevanpelt.com/.netlify/functions/speelteller';
  var STIL = 10 * 60 * 1000; // na 10 minuten zonder aanraken stopt het tellen
  var NIEUW = 30 * 60 * 1000; // na een half uur weg begint een nieuwe speelbeurt

  var host = location.hostname;
  var wie = host.indexOf('owenvanpelt') >= 0 ? 'owen' : host.indexOf('jakevanpelt') >= 0 ? 'jake' : 'onbekend';
  var aan = true;
  var sessie, start, sec, laatsteAanraking, laatsteTik, weg = 0, verstuurd = 0;

  function nieuweSessie() {
    sessie = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    start = Date.now();
    sec = 0;
    verstuurd = 0;
    laatsteAanraking = Date.now();
    laatsteTik = Date.now();
  }
  nieuweSessie();

  function stuur() {
    if (!aan || sec < 5 || sec === verstuurd) return;
    verstuurd = sec;
    var data = JSON.stringify({ spel: spel, wie: wie, sessie: sessie, start: start, sec: Math.round(sec), site: host || 'bestand' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ADRES, data)) return;
    } catch (e) {}
    try { fetch(ADRES, { method: 'POST', body: data, keepalive: true, mode: 'no-cors' }); } catch (e) {}
  }

  function tik() {
    var nu = Date.now();
    var stap = Math.min(nu - laatsteTik, 15000); // nooit meer dan één tik tegelijk (slaapstand)
    laatsteTik = nu;
    if (document.visibilityState === 'visible' && nu - laatsteAanraking < STIL) sec += stap / 1000;
  }

  function aangeraakt() { laatsteAanraking = Date.now(); }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (t) {
    window.addEventListener(t, aangeraakt, { passive: true, capture: true });
  });

  setInterval(tik, 5000);
  setInterval(function () { tik(); stuur(); }, 60000);

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      tik();
      stuur();
      weg = Date.now();
    } else {
      if (weg && Date.now() - weg > NIEUW) nieuweSessie();
      laatsteTik = Date.now();
      aangeraakt();
    }
  });
  window.addEventListener('pagehide', function () { tik(); stuur(); });

  window.speelteller = {
    wie: function (naam) {
      naam = String(naam || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20);
      if (!naam || naam === wie) return;
      if (sec >= 5) { tik(); stuur(); }
      wie = naam;
      nieuweSessie();
    },
    uit: function () { aan = false; },
    aan: function () { aan = true; },
  };
})();
