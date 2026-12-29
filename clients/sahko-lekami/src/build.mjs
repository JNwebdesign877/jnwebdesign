// Builds the five pages in site/. Run: node src/build.mjs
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
  ['keittio', [800, 1500], [800, 664], 'Keittiön epäsuora valaistus', 'w'],
  ['portaikko', [800, 1500], [800, 939], 'Portaikon LED-käsijohde', 't'],
  ['sulana', [700, 1300], [700, 483], 'Pihan sulanapitokaapelit ennen valua', 'f']
];
const values = [
  ['Aikataulu', 'Pidämme kiinni sovitusta,'],
  ['Ammattiylpeys', 'teemme työmme ammattitaidolla'],
  ['Asiakas', 'ja rakennamme pitkäaikaisia asiakassuhteita laadukkaan palvelun varaan.']
];
const ld = { '@context': 'https://schema.org', '@type': 'Electrician', name: 'Sähkö-Lekami Oy', email: cfg.email, foundingDate: '1996', areaServed: ['Uusimaa', 'Suomi'], address: { '@type': 'PostalAddress', addressLocality: 'Helsinki', addressCountry: 'FI' }, ...(cfg.phone && { telephone: cfg.phone.replace(/\s/g, '').replace(/^0/, '+358') }) };
const phone = (cls = '') => cfg.phone ? `<a${cls && ` class="${cls}"`} href="tel:${cfg.phone.replace(/\s/g, '').replace(/^0/, '+358')}">${cfg.phone}</a>` : '';

const links = [['index', 'Etusivu'], ['palvelut', 'Palvelut'], ['kohteet', 'Kohteet'], ['yritys', 'Yritys'], ['yhteys', 'Yhteys']];
const doors = [
  ['palvelut', 'Palvelut', 'Yhdestä pistorasiasta koko talon sähköihin', 'lattia', [800, 1500], [800, 600]],
  ['kohteet', 'Kohteet', 'Katso, mitä olemme kytkeneet', 'olohuone', [700, 1300], [700, 637]],
  ['yritys', 'Yritys', 'Helsinkiläinen sähköalan yritys vuodesta 1996', 'autot', [1000, 1800], [1800, 810]]
];
const arrow = '<svg class="arrow" viewBox="0 0 32 24" aria-hidden="true"><path d="M0 12H29M19 2l10 10-10 10" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
const doorsHtml = `<nav class="doors" aria-label="Sivut">${doors.map(d => `
  <a href="${d[0]}.html">${img(d[3], d[4], '', '(max-width:760px) 100vw, 45vw', d[5])}<span><b>${d[1]} ${arrow}</b>${d[2]}</span></a>`).join('')}
</nav>`;
const cta = (cls = '') => `<section class="cta ${cls}">
  <h2>Kerro, mitä pitäisi kytkeä</h2>
  <p><a class="btn" href="yhteys.html">Ota yhteyttä</a>${phone('mail')}<a class="mail" href="mailto:${cfg.email}">${cfg.email}</a></p>
</section>`;

// Service area map: town shapes from src/map.py, label places by hand where the town is small.
const map = JSON.parse(read('map.json'));
const spot = { Kauniainen: [232, 606, 'M229 500V590'], 'Järvenpää': [388, 283], Kerava: [396, 357], Tuusula: [336, 325], Helsinki: [352, 480], Kirkkonummi: [131, 545], Pornainen: [488, 298] };
const [hx, hy] = map.towns.Helsinki.at;
const names = Object.keys(map.towns).sort((a, b) => a.localeCompare(b, 'fi'));
const mapHtml = `<svg class="map" viewBox="-14 -6 ${map.w + 28} ${map.h + 12}" role="img" aria-label="Kartta toiminta-alueesta: ${names.join(', ')}">
${names.map(n => { const t = map.towns[n]; return `<path class="town" style="--d:${Math.round(Math.hypot(t.at[0] - hx, t.at[1] - hy))}" d="${t.d}"/>`; }).join('\n')}
${names.map(n => { const [x, y, l] = spot[n] || map.towns[n].at; return `${l ? `<path class="lead" d="${l}"/>` : ''}<text x="${x}" y="${y}"${l ? ' class="out"' : ''}>${n}</text>`; }).join('')}
</svg>`;

const page = (file, title, desc, body) => {
  const nav = links.map(([f, t]) => `<a href="${f}.html"${f === file ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="fi">
<head>
<meta charset="utf-8">
<title>${title}</title>
${file === 'index' ? '<meta name="claude:search" content="Yrityksen verkkosivusto helsinkiläiselle sähköurakoitsijalle. Etusivulla yksi iso lause ja kolme pientä valokatkaisinta, jotka vaihtavat kuvaa. Erilliset sivut palveluille, kohteille, yritykselle ja yhteydenotolle. Valkoinen, musta ja limenvihreä.">\n' : ''}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
${cfg.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#ffffff">
<link rel="icon" href="${icon}">
<link rel="preload" href="fonts/encode-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>document.documentElement.classList.add('js')</script>
${file === 'index' ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n` : ''}</head>
<body class="p-${file}">
<a class="skip" href="#sisalto">Siirry sisältöön</a>
<header class="top">
  <a class="logo" href="index.html">${logo}</a>
  <nav id="valikko" aria-label="Päävalikko">${nav}</nav>
  <a class="btn" href="yhteys.html">Ota yhteyttä</a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="valikko" aria-label="Valikko"><i></i></button>
</header>
<main id="sisalto">
${body}
</main>
<footer><b>Sähkö-Lekami Oy</b><span>Helsinki, vuodesta 1996</span>${phone()}<a href="mailto:${cfg.email}">${cfg.email}</a><nav aria-label="Alavalikko">${nav}</nav></footer>
<script src="main.js"></script>
</body>
</html>
`;
  writeFileSync(new URL(`../site/${file}.html`, here), html);
  console.log(`site/${file}.html`, html.length);
};

page('index', 'Sähkö-Lekami Oy | Sähköasennukset, huolto ja projektit Helsingissä',
  'Sähköurakointi, huoltotyöt ja projektikohtaiset sähköasennukset Uudellamaalla ja projektikohteissa koko Suomessa. Vuodesta 1996.',
  `<section class="hero">
  <div class="stage">
    <div class="shots">${hero.map((h, i) => `
      <div class="shot${i ? '' : ' on'}"><picture><source media="(max-width:760px)" srcset="img/${h.p}-m-900.webp">${img(h.p, h.ws, h.alt, '100vw', [1800, 1188], i ? 'loading="lazy"' : 'fetchpriority="high"')}</picture><i class="strip" aria-hidden="true"></i></div>`).join('')}
    </div>
    <div class="say">
      <div class="line"><h1>Meille mikään työ ei ole liian pieni</h1>
      <div class="switches" role="group" aria-label="Vaihda kuvaa">${hero.map((h, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><i class="sw" aria-hidden="true"></i><span>${h.w}</span></button>`).join('')}</div></div>
      <div class="lead">
        <p>Sähköurakointi, huoltotyöt ja projektikohtaiset sähköasennukset Uudellamaalla ja projektikohteissa koko Suomessa.</p>
        <form class="quick" action="yhteys.html"><label class="vh" for="q">Mitä tarvitset?</label><input id="q" type="text" placeholder="Mitä tarvitset?" autocomplete="off"><button class="btn">Pyydä tarjous</button></form>
      </div>
    </div>
  </div>
</section>

${doorsHtml}
<section class="values" aria-label="Lupauksemme">
  <dl>${values.map(v => `<div><dt>${v[0]}</dt><dd>${v[1]}</dd></div>`).join('')}</dl>
</section>

${cta('night')}`);

page('palvelut', 'Palvelut | Sähkö-Lekami Oy',
  'Sähköasennukset, valaistus, lattialämmitys, lämminvesivaraajien korjaukset ja taloyhtiöiden sähkötyöt Uudellamaalla.',
  `<section class="services">
  <div class="track" style="--n:${services.length}"><div class="cols">
    <div class="pane" aria-hidden="true">${services.map((s, i) => img(s[2], [800, 1500], '', '50vw', s[3], `loading="lazy"`)).join('')}</div>
    <div class="list"><h1>Mitä teemme</h1>
    <ul>${services.map((s, i) => `
      <li${i ? '' : ' class="on"'}>${img(s[2], [800, 1500], s[4], '(max-width:900px) 100vw, 1px', s[3])}<h3><button type="button">${s[0]}</button></h3><div class="more"><p>${s[1]}</p></div></li>`).join('')}
    </ul></div>
  </div></div>
  <p class="also"><b>Lisäksi</b> sähköautojen latausasemat, aurinkopaneelit, antennit ja tietoverkot.</p>
</section>

${cta()}`);

page('kohteet', 'Kohteet | Sähkö-Lekami Oy',
  'Kuvia Sähkö-Lekamin töistä: kuntosalin, kodin ja liiketilojen valaistusta, sähkökeskus ja sulanapitokaapelointi.',
  `<section class="work">
  <h1>Meidän asennuksiamme</h1>
  <div class="wall">${work.map(w => `
    <figure class="${w[4]}">${img(w[0], w[1], w[3], '(max-width:760px) 100vw, 60vw', w[2])}<figcaption>${w[3]}</figcaption></figure>`).join('')}
  </div>
</section>

${cta()}`);

page('yritys', 'Yritys | Sähkö-Lekami Oy',
  'Sähkö-Lekami Oy on vuonna 1996 perustettu helsinkiläinen sähköalan yritys.',
  `<section class="about">
  <figure>${img('asentaja', [738], 'Asentaja kytkee kaapeleita avoimen sähkökeskuksen edessä', '(max-width:900px) 100vw, 46vw', [738, 982])}</figure>
  <div>
    <h1>Töitä paiskimme hymyssä suin</h1>
    <p>Sähkö-Lekami Oy on vuonna 1996 perustettu helsinkiläinen sähköalan yritys. Olemme tehneet sähköasennustöitä sekä lämminvesivaraajien korjauksia ammattitaidolla ja -ylpeydellä jo 30 vuotta. Töitä paiskimme hymyssä suin, koska me tykkäämme työstämme. Toteutamme jokaisen tehtävän tarkasti sähköalan standardien mukaan – meille mikään työ ei ole liian pieni.</p>
  </div>
</section>

<figure class="vans">${img('autot', [1000, 1800, 2600], 'Viisi Sähkö-Lekamin pakettiautoa rivissä', '100vw', [1800, 810])}</figure>

${cta()}`);

page('yhteys', 'Yhteys | Sähkö-Lekami Oy',
  'Ota yhteyttä Sähkö-Lekamiin: ' + [cfg.phone, cfg.email].filter(Boolean).join(', ') + '.',
  `<section class="contact">
  ${mono}
  <div class="in">
    <div class="pitch"><h1>Kerro, mitä pitäisi kytkeä</h1>
      <p>Täytä lomake, soita tai laita sähköpostia:</p>
      <a class="mail" href="mailto:${cfg.email}">${cfg.email.replace('@', '<wbr>@')}</a>${phone('mail tel')}</div>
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

<section class="area">
  <div><h2>Missä teemme töitä</h2>
    <p>Projektikohteissa palvelemme koko Suomessa.</p>
    <p class="btns"><a class="btn" href="#lomake">Kerro työstäsi</a>${phone('mail')}</p>
    <small>Kartan rajat: Tilastokeskus, CC BY 4.0.</small></div>
  <div class="chart">${mapHtml}
    <p class="ask">Kerro lyhyesti mitä pitäisi tehdä ja missä. Otamme yhteyttä ja sovitaan kohdekäynti.</p></div>
</section>`);
