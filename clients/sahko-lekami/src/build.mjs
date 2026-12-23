// Builds site/index.html. Run: node src/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
const read = f => readFileSync(new URL(f, here), 'utf8');
const cfg = JSON.parse(read('config.json'));
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// The SL monogram redrawn from the client's logo file, one stroke per line.
const lines = [
  'M582 296.7H420.7V57.5H213A91.9 91.9 0 0 0 213 241.2H358.7',
  'M358.7 171V361.3H582',
  'M196.5 177.5H236.3A91.9 91.9 0 0 1 236.3 361.3H73.5',
  'M113 297H225.7'
];
const gap = '<clipPath id="gap"><path d="M0 0H640V225.2H0ZM0 256.2H640V640H0Z"/></clipPath>';
const logo = `<svg viewBox="66 44 524 540" role="img" aria-label="Sähkö-Lekami Oy"><defs>${gap}
<linearGradient id="g0" gradientUnits="userSpaceOnUse" x1="115" x2="582"><stop offset=".15" stop-color="#badb67"/><stop offset=".62" stop-color="#4a5726"/><stop offset=".82" stop-color="#1c2a12"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="g1" gradientUnits="userSpaceOnUse" x1="352" x2="582"><stop stop-color="#82994a"/><stop offset=".45" stop-color="#4a5726"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="g2" gradientUnits="userSpaceOnUse" x1="73" x2="335"><stop offset=".25" stop-color="#badb67"/><stop offset=".55" stop-color="#8fa953"/><stop offset="1" stop-color="#465223"/></linearGradient></defs>
<g fill="none" stroke-width="12.7"><path d="${lines[0]}" stroke="url(#g0)"/><path d="${lines[1]}" stroke="url(#g1)"/><g clip-path="url(#gap)"><path d="${lines[2]}" stroke="url(#g2)"/></g><path d="${lines[3]}" stroke="url(#g2)"/></g>
<path fill="#1b1b1b" d="${read('wordmark.txt')}"/></svg>`;
const mono = `<svg class="mono" viewBox="66 44 524 326" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="12.7">${lines.map((d, i) => `<path pathLength="1" d="${d}"${i === 2 ? ' clip-path="url(#gap)"' : ''}/>`).join('')}</g></svg>`;
const icon = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 -40 580 500"><rect x="40" y="-40" width="580" height="500" rx="90" fill="#12160d"/><g fill="none" stroke="#badb67" stroke-width="24">${lines.map(d => `<path d="${d}"/>`).join('')}</g></svg>`);

const img = (n, ws, alt, sizes, wh, extra = 'loading="lazy"') =>
  `<img src="img/${n}-${ws[0]}.webp" srcset="${ws.map(w => `img/${n}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${wh[0]}" height="${wh[1]}" alt="${esc(alt)}" ${extra}>`;

const hero = [
  { w: 'Sähköasennukset', k: 'Sähköasennus', p: 'gym', ws: [1000, 1800, 2600], alt: 'Kuntosali, jonka kattoon on asennettu valaisevat LED-kehät' },
  { w: 'Huoltotyöt', k: 'Huoltotyö', p: 'kaapeli', ws: [1000, 2048], alt: 'Sähkö-Lekamin asentaja liittää kaapelia avoimen jakokaapin ja pakettiauton vieressä' },
  { w: 'Projektit', k: 'Projekti', p: 'tikkaat', ws: [1000, 1800, 2600], alt: 'Asentaja tikkailla kytkemässä kattoa työmaalla' }
];
const services = [
  ['Uudiskohteet ja saneeraukset', 'Omakotitalot, rivitalot ja kerrostalot. Teemme koko urakan tai yhden rajatun osan.', 'hirsitalo', [800, 527], 'Sähkö-Lekamin pakettiauto hirsitalon työmaalla metsän reunassa'],
  ['Liiketilat ja hallit', 'Sähköt ja valaistus myymälään, saliin tai tuotantotilaan, uutena tai muutostyönä.', 'myymala', [800, 638], 'Myymälä, jonka kattoon on asennettu kiskovalaisimet'],
  ['Taloyhtiöt', 'Vikojen korjaukset, palovaroittimien vaihdot, lämpökamerakuvaukset ja huoltosopimukset.', 'jakokaappi', [800, 725], 'Avoin jakokaappi ja pakettiauto pihatiellä kesällä'],
  ['Valaistus', 'Sisä- ja ulkovalot, LED-listat ja älykkäät ohjaukset kotiin ja liiketilaan.', 'portaikko', [800, 939], 'Puuportaikko, jonka käsijohteessa on LED-valo'],
  ['Kodin sähkötyöt', 'Pistorasia, kiuas, liesi tai uusi sähkökeskus. Pienikin työ on meille tervetullut.', 'keittio', [800, 664], 'Keittiö, jossa on säleverhoiltu katto ja epäsuora valaistus'],
  ['Lattialämmitys ja sulanapito', 'Lämpöä lattiaan, ja jäätön piha ja katto talveksi.', 'lattia', [800, 600], 'Asentaja levittää lattialämmitystä hirsitalossa'],
  ['Lämminvesivaraajat ja huolto', 'Korjaamme lämminvesivaraajat ja etsimme vian, kun sähkö ei toimi.', 'huolto', [800, 1067], 'Asentaja Sähkö-Lekamin hupparissa työssä teknisessä tilassa']
];
const work = [
  ['sali', [900, 1800], [900, 628], 'Kuntosalin LED-kehät', 'w'],
  ['pilari', [700, 1300], [700, 933], 'Pilarin kohdevalot', 't'],
  ['keskus', [700, 1300], [700, 933], 'Sähkökeskus hirsiseinällä', 't'],
  ['olohuone', [700, 1300], [700, 637], 'Olohuoneen valaistus', 'w'],
  ['seina', [700, 1300], [700, 536], 'Kohdevalot seinälle', 'm'],
  ['kampaamo', [700, 1300], [700, 859], 'Kampaamon valaistus', 'm'],
  ['kitarat', [700, 1300], [700, 933], 'Kitaraliikkeen kohdevalot', 'm'],
  ['sulana', [700, 1300], [700, 483], 'Pihan sulanapitokaapelit ennen valua', 'f']
];
const values = [
  ['Aikataulu', 'Pidämme kiinni sovitusta,'],
  ['Ammattiylpeys', 'teemme työmme ammattitaidolla'],
  ['Asiakas', 'ja rakennamme pitkäaikaisia asiakassuhteita laadukkaan palvelun varaan.']
];
const ld = { '@context': 'https://schema.org', '@type': 'Electrician', name: 'Sähkö-Lekami Oy', email: cfg.email, foundingDate: '1996', areaServed: ['Uusimaa', 'Suomi'], address: { '@type': 'PostalAddress', addressLocality: 'Helsinki', addressCountry: 'FI' }, ...(cfg.phone && { telephone: cfg.phone }) };
const phone = cfg.phone ? `<a href="tel:${cfg.phone.replace(/\s/g, '')}">${cfg.phone}</a>` : '';

const html = `<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<title>Sähkö-Lekami Oy | Sähköasennukset, huolto ja projektit Helsingissä</title>
<meta name="claude:search" content="Yrityksen verkkosivu helsinkiläiselle sähköurakoitsijalle. Etusivulla yksi iso lause ja kolme pientä valokatkaisinta, jotka vaihtavat kuvaa, alla palvelut, kuvia töistä ja yhteydenottolomake. Valkoinen, musta ja limenvihreä.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Sähköurakointi, huoltotyöt ja projektikohtaiset sähköasennukset Uudellamaalla ja projektikohteissa koko Suomessa. Vuodesta 1996.">
${cfg.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${icon}">
<link rel="preload" href="fonts/encode-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<a class="skip" href="#sisalto">Siirry sisältöön</a>
<header class="top">
  <a class="logo" href="#alku">${logo}</a>
  <nav aria-label="Päävalikko"><a href="#yritys">Yritys</a><a href="#palvelut">Palvelut</a><a href="#kohteet">Kohteet</a></nav>
  <a class="btn" href="#yhteys">Ota yhteyttä</a>
</header>
<main id="sisalto">

<section class="hero" id="alku" data-on="0">
  <div class="stage">
    <div class="shots">${hero.map((h, i) => `
      <div class="shot${i ? '' : ' on'}"><picture><source media="(max-width:760px)" srcset="img/${h.p}-m-900.webp">${img(h.p, h.ws, h.alt, '100vw', [1800, 1188], i ? 'loading="lazy"' : 'fetchpriority="high"')}</picture><i class="strip" aria-hidden="true"></i></div>`).join('')}
    </div>
    <div class="say">
      <div class="line"><h1>Meille mikään työ ei ole liian pieni</h1>
      <div class="switches" role="group" aria-label="Vaihda kuvaa">${hero.map((h, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><i class="sw" aria-hidden="true"></i><span>${h.w}</span></button>`).join('')}</div></div>
      <div class="lead">
        <p>Sähköurakointi, huoltotyöt ja projektikohtaiset sähköasennukset Uudellamaalla ja projektikohteissa koko Suomessa.</p>
        <form class="quick"><label class="vh" for="q">Mitä tarvitset?</label><input id="q" type="text" placeholder="Mitä tarvitset?" autocomplete="off"><button class="btn">Pyydä tarjous</button></form>
      </div>
    </div>
  </div>
</section>

<section class="about" id="yritys">
  <figure>${img('tuuletus', [700, 1400], 'Asentaja näyttää hauista valmiin lattialämmityksen päällä', '(max-width:900px) 100vw, 46vw', [700, 747])}</figure>
  <div>
    <h2>Töitä paiskimme hymyssä suin</h2>
    <p>Sähkö-Lekami Oy on vuonna 1996 perustettu helsinkiläinen sähköalan yritys. Olemme tehneet sähköasennustöitä sekä lämminvesivaraajien korjauksia ammattitaidolla ja -ylpeydellä jo 30 vuotta. Töitä paiskimme hymyssä suin, koska me tykkäämme työstämme. Toteutamme jokaisen tehtävän tarkasti sähköalan standardien mukaan – meille mikään työ ei ole liian pieni.</p>
  </div>
</section>

<section class="services" id="palvelut">
  <div class="track" style="--n:${services.length}"><div class="cols">
    <div class="pane" aria-hidden="true">${services.map((s, i) => img(s[2], [800, 1500], '', '50vw', s[3], `loading="lazy"`)).join('')}</div>
    <div class="list"><h2>Mitä teemme</h2>
    <ul>${services.map((s, i) => `
      <li${i ? '' : ' class="on"'}>${img(s[2], [800, 1500], s[4], '(max-width:900px) 100vw, 1px', s[3])}<h3><button type="button">${s[0]}</button></h3><div class="more"><p>${s[1]}</p></div></li>`).join('')}
    </ul></div>
  </div></div>
  <p class="also"><b>Lisäksi</b> sähköautojen latausasemat, aurinkopaneelit sekä antennit, tietoverkot ja turvajärjestelmät.</p>
</section>

<section class="work" id="kohteet">
  <h2>Meidän kytkemää</h2>
  <div class="wall">${work.map(w => `
    <figure class="${w[4]}">${img(w[0], w[1], w[3], '(max-width:760px) 100vw, 60vw', w[2])}<figcaption>${w[3]}</figcaption></figure>`).join('')}
  </div>
</section>

<section class="values" aria-label="Lupauksemme">
  <dl>${values.map(v => `<div><dt>${v[0]}</dt><dd>${v[1]}</dd></div>`).join('')}</dl>
</section>

<figure class="vans">${img('autot', [1000, 1800, 2600], 'Viisi Sähkö-Lekamin pakettiautoa rivissä', '100vw', [1800, 810])}</figure>

<section class="contact" id="yhteys">
  ${mono}
  <div class="in">
    <div class="pitch"><h2>Kerro, mitä pitäisi kytkeä</h2>
      <p>Kirjoita muutama sana työstä ja paikasta, niin palaamme asiaan. Voit myös laittaa sähköpostia:</p>
      <a class="mail" href="mailto:${cfg.email}">${cfg.email.replace('@', '<wbr>@')}</a>${phone}</div>
    <form class="full" id="lomake" novalidate data-endpoint="${cfg.formKey ? esc(cfg.formEndpoint) : ''}" data-key="${esc(cfg.formKey)}" data-mail="${cfg.email}">
      <fieldset><legend>Mistä on kyse?</legend>${hero.map((h, i) => `<label class="chip"><input type="radio" name="tyyppi" value="${h.k}" id="t${i}"${i ? '' : ' checked'}><i class="sw" aria-hidden="true"></i>${h.k}</label>`).join('')}</fieldset>
      <p><label for="nimi">Nimi</label><input id="nimi" name="nimi" autocomplete="name" required><em></em></p>
      <p><label for="yht">Puhelin tai sähköposti</label><input id="yht" name="yhteystieto" required><em></em></p>
      <p class="wide"><label for="viesti">Mitä tarvitset ja missä?</label><textarea id="viesti" name="viesti" rows="4" required></textarea><em></em></p>
      <input class="vh" tabindex="-1" autocomplete="off" name="botcheck" aria-hidden="true">
      <div class="wide send"><button class="btn">Lähetä viesti</button><small>Käytämme tietojasi vain yhteydenottoosi vastaamiseen.</small></div>
      <p class="wide note" role="status"></p>
    </form>
  </div>
</section>
</main>
<footer><b>Sähkö-Lekami Oy</b><span>Helsinki, vuodesta 1996</span><a href="mailto:${cfg.email}">${cfg.email}</a><a href="#alku">Takaisin ylös</a></footer>
<script src="main.js"></script>
</body>
</html>
`;
writeFileSync(new URL('../site/index.html', here), html);
console.log('site/index.html', html.length);
