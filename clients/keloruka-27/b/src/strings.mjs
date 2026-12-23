// Version B: an evening at the cabin, told in Finnish words. English is the first language. Shared texts come from ../../src/strings.mjs
export const pages = {
  en: { home: 'index.html', cabin: 'cabin.html', ruka: 'ruka.html', book: 'inquiry.html' },
  fi: { home: 'index.html', cabin: 'mokki.html', ruka: 'ruka.html', book: 'tiedustelu.html' },
  sv: { home: 'index.html', cabin: 'stugan.html', ruka: 'ruka.html', book: 'forfragan.html' }
};
export const words = [
  { w: 'kelo', t: '16:00', a: 'g-eteinen', b: 'c-kitchen' },
  { w: 'takka', t: '17:30', a: 'c-living', b: 'living' },
  { w: 'yhdessä', t: '19:00', a: 'g-kattaus', b: 'table' },
  { w: 'löyly', t: '20:30', a: 'sauna', b: 'c-shower' },
  { w: 'iltapala', t: '22:00', a: 'g-iltapala', b: 'c-porch2' },
  { w: 'revontulet', t: '23:30', full: 'outside' },
  { w: 'hiljaisuus', t: '01:00', a: 'bed-double', b: 'bed-twin' },
  { w: 'aamukahvi', t: '08:30', a: 'c-porch', b: 'g-portaat' },
  { w: 'rinne', t: '10:00', list: true },
  { w: 'tervetuloa', t: '16:00', end: true, c: 'g-syksy' }
];
export const B = {
en: {
  title: 'Keloruka 27 | A log cabin near the Arctic Circle, Ruka, Finland',
  desc: 'A log cabin for 12 at Ruka in northern Finland, about 45 kilometres south of the Arctic Circle. Big sauna, fireplace, and the slopes 200 metres away.',
  h1: 'There is a cabin just below the Arctic Circle.',
  intro: ['It looks the way you hoped Lapland would look: round logs, a low roof under the snow and light in the windows.', 'It was built in 1980 as one of the first real log cabins at Ruka. The slopes are 200 metres away. But when the door closes, there is only the fire, the sauna and the quiet.'],
  hint: 'Scroll for an evening in ten Finnish words', story: 'An evening at the cabin in ten Finnish words', goTo: 'Go to',
  words: {
    kelo: ['Silver-grey pine', 'A pine that dies standing and dries for years until it turns silver. The word is in the cabin’s name. Step inside, and there are round logs on every side.'],
    takka: ['The fireplace', 'Boots off, wool socks on. The living room has a stone fireplace and a red corner sofa with room for the whole group.'],
    yhdessä: ['Together', 'One long table, benches and candles, with the kitchen right beside it. Everyone eats at the same time.'],
    löyly: ['The steam in the sauna', 'Throw water on the hot stones and wait. Finns have a word for the heat that rises. The cabin’s sauna is big enough to share.'],
    iltapala: ['The little meal before bed', 'You have been in the sauna and nobody wants to go to sleep yet. Put something good on the table and light the candles.'],
    revontulet: ['Northern lights', 'The word means fox fires. In the old story, a fox runs across the fells and its tail sweeps sparks into the sky. Nobody can promise them, so seeing them is said to bring good luck.'],
    hiljaisuus: ['Silence', 'Five bedrooms for two, each with a door to close. Outside, the snow softens every sound.'],
    aamukahvi: ['Morning coffee', 'Sheepskins on the benches and daylight through the glass porch. Take your time.'],
    rinne: ['The slope', 'You can leave the car where it is. This is how far you walk from the door.'],
    tervetuloa: ['Welcome', 'Tell us when you would like to come and how many you are. The owner answers by email.'] },
  cabinW: 'mökki', cabinM: 'The cabin', cabinT: 'In Finland a mökki is where you go to slow down. This one has five bedrooms, a stone fireplace, a big sauna and one table for everyone.',
  rukaW: 'tunturi', rukaM: 'Ruka, the fell outside the door', rukaT: 'A tunturi is a rounded northern fell. Ruka is one of them, about 45 kilometres south of the Arctic Circle.',
  seasonsH: 'When to come', seasons: [['Snow', 'The first snow often falls in October. You can usually enjoy winter from November to May.'], ['Autumn colours', 'In the middle of September the forest and the fells turn red and yellow.'], ['Northern lights', 'They need a dark, clear sky, and nobody can predict them for certain.']], src: 'Sources: ruka.fi and Wikipedia, December 2026.', near: 'From the door', bookW: 'tervetuloa', far: 'to the Arctic Circle'
},
fi: {
  title: 'Keloruka 27 | Hirsimökki lähellä napapiiriä, Ruka',
  desc: 'Hirsimökki 12 hengelle Rukalla, noin 45 kilometriä napapiiriltä etelään. Iso sauna, takka ja rinteet 200 metrin päässä.',
  h1: 'Juuri napapiirin alapuolella on mökki.',
  intro: ['Se näyttää siltä, miltä pohjoisen kuuluukin näyttää: pyöreät hirret, matala katto lumen alla ja valo ikkunoissa.', 'Mökki rakennettiin vuonna 1980, ja se on yksi Rukan ensimmäisistä aidoista hirsimökeistä. Rinteisiin on 200 metriä. Kun ovi sulkeutuu, jäljellä ovat tuli, sauna ja hiljaisuus.'],
  hint: 'Vieritä läpi illan, kymmenen sanaa', story: 'Ilta mökillä kymmenessä sanassa', goTo: 'Siirry kohtaan',
  words: {
    kelo: ['Hopeanharmaa honka', 'Mänty, joka kuolee pystyyn ja kuivuu vuosia, kunnes se muuttuu hopeiseksi. Sana on mökin nimessäkin. Sisällä pyöreitä hirsiä on joka puolella.'],
    takka: ['Tuli palamaan', 'Kengät pois ja villasukat jalkaan. Olohuoneessa on kivitakka ja punainen kulmasohva, jolle mahtuu koko porukka.'],
    yhdessä: ['Kaikki samaan pöytään', 'Yksi pitkä pöytä, penkit ja kynttilät, ja keittiö heti vieressä. Kaikki syövät samaan aikaan.'],
    löyly: ['Kiukaalta nouseva lämpö', 'Heitä vettä kiville ja odota hetki. Mökin sauna on niin iso, että löylyihin mennään porukalla.'],
    iltapala: ['Vielä jotain pientä', 'Saunassa on käyty, eikä kukaan halua vielä nukkumaan. Jotain hyvää pöytään ja kynttilät palamaan.'],
    revontulet: ['Ketun sytyttämät', 'Vanhassa tarinassa kettu juoksee tuntureilla ja sen häntä huiskii kipinöitä taivaalle. Niitä ei voi luvata kukaan, siksi niiden näkeminen tietää onnea.'],
    hiljaisuus: ['Hyvää yötä', 'Viisi kahden hengen makuuhuonetta, ja jokaisessa ovi, jonka voi sulkea. Ulkona lumi pehmentää kaikki äänet.'],
    aamukahvi: ['Lasikuistilla', 'Lampaantaljat penkeillä ja päivänvalo lasien läpi. Mihinkään ei ole kiire.'],
    rinne: ['Ovelta kävellen', 'Auton voi jättää paikalleen. Näin pitkä matka ovelta on.'],
    tervetuloa: ['Milloin tulette?', 'Kerro, milloin tulisitte ja montako teitä on. Omistaja vastaa sähköpostilla.'] },
  cabinW: 'mökki', cabinM: 'Tilaa kahdelletoista', cabinT: 'Mökille mennään hidastamaan. Täällä on viisi makuuhuonetta, kivitakka, iso sauna ja yksi pöytä kaikille.',
  rukaW: 'tunturi', rukaM: 'Ruka alkaa ovelta', rukaT: 'Rukatunturi on noin 45 kilometriä napapiiriltä etelään. Rinteisiin, ravintoloihin ja kauppaan kävelee mökiltä.',
  seasonsH: 'Milloin tulla', seasons: [['Lumi', 'Ensilumi sataa usein lokakuussa. Talvesta voi yleensä nauttia marraskuusta toukokuuhun.'], ['Ruska', 'Syyskuun puolivälissä metsä ja tunturit värjäytyvät punaisiksi ja keltaisiksi.'], ['Revontulet', 'Ne tarvitsevat pimeän ja selkeän taivaan, eikä niitä voi ennustaa varmasti.']], src: 'Lähteet: ruka.fi ja Wikipedia, joulukuu 2026.', near: 'Mökin ovelta', bookW: 'tervetuloa', far: 'napapiirille'
},
sv: {
  title: 'Keloruka 27 | Timmerstuga nära polcirkeln, Ruka',
  desc: 'Timmerstuga för 12 i Ruka i norra Finland, cirka 45 kilometer söder om polcirkeln. Stor bastu, öppen spis och backarna 200 meter bort.',
  h1: 'Strax söder om polcirkeln står en stuga.',
  intro: ['Den ser ut så som man hoppas att Lappland ska se ut: runda stockar, lågt tak under snön och ljus i fönstren.', 'Den byggdes 1980 som en av de första riktiga timmerstugorna i Ruka. Backarna ligger 200 meter bort. Men när dörren stängs finns bara elden, bastun och tystnaden.'],
  hint: 'Scrolla genom en kväll i tio finska ord', story: 'En kväll i stugan i tio finska ord', goTo: 'Gå till',
  words: {
    kelo: ['Silvergrå tall', 'En tall som dör stående och torkar i åratal tills den blir silvergrå. Ordet finns i stugans namn. Kliv in, och du har runda stockar på alla sidor.'],
    takka: ['Den öppna spisen', 'Av med skorna, på med yllesockorna. I vardagsrummet finns en spis av sten och en röd hörnsoffa med plats för hela gänget.'],
    yhdessä: ['Tillsammans', 'Ett långt bord, bänkar och levande ljus, med köket precis intill. Alla äter samtidigt.'],
    löyly: ['Ångan i bastun', 'Kasta vatten på de heta stenarna och vänta. Finskan har ett eget ord för värmen som stiger. Stugans bastu är stor nog att dela.'],
    iltapala: ['Kvällsmackan före sängen', 'Ni har badat bastu och ingen vill lägga sig än. Ställ fram något gott och tänd ljusen.'],
    revontulet: ['Norrsken', 'Ordet betyder räveldar. I den gamla sagan springer en räv över fjällen och svansen sveper upp gnistor på himlen. Ingen kan lova dem, och därför sägs de föra tur med sig.'],
    hiljaisuus: ['Tystnad', 'Fem sovrum för två, vart och ett med en dörr att stänga. Utanför dämpar snön alla ljud.'],
    aamukahvi: ['Morgonkaffe', 'Fårskinn på bänkarna och dagsljus genom glasverandan. Ta det lugnt.'],
    rinne: ['Backen', 'Bilen kan stå kvar. Så här långt går du från dörren.'],
    tervetuloa: ['Välkommen', 'Berätta när ni vill komma och hur många ni är. Ägaren svarar via e-post.'] },
  cabinW: 'mökki', cabinM: 'Stugan', cabinT: 'I Finland åker man till sin mökki för att varva ner. Den här har fem sovrum, öppen spis av sten, stor bastu och ett bord för alla.',
  rukaW: 'tunturi', rukaM: 'Ruka, fjället utanför dörren', rukaT: 'En tunturi är ett rundat nordligt fjäll. Ruka är ett av dem, cirka 45 kilometer söder om polcirkeln.',
  seasonsH: 'När ska man komma', seasons: [['Snö', 'Den första snön faller ofta i oktober. Vintern kan man oftast njuta av från november till maj.'], ['Höstfärger', 'I mitten av september blir skogen och fjällen röda och gula.'], ['Norrsken', 'Det kräver en mörk och klar himmel, och ingen kan förutsäga det säkert.']], src: 'Källor: ruka.fi och Wikipedia, december 2026.', near: 'Från dörren', bookW: 'tervetuloa', far: 'till polcirkeln'
} };
