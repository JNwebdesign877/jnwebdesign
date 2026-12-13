# Generates the Tase demo pages in site/demos/tase/ (Finnish) and en/ (English).
# Tase is a fictional accounting firm in Kallio, Helsinki, made as a portfolio demo.
# The output is plain static HTML; this script is only a convenience for editing.
# Run:  python src/demos/tase.py
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2] / "site" / "demos" / "tase"
VER = "2"  # bump when CSS or JS changes, so browsers fetch the new files
LANGS = ["fi", "en"]
PAGES = ["index", "palvelut", "yhteys"]
DOMAIN = "https://jnwebdesign.com/demos/tase/"

MARK = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5h18M3 12h18M12 12v8" '
        'fill="none" stroke="currentColor" stroke-width="2.2"/></svg>')

T = {
 "fi": dict(
  html_lang="fi", skip="Siirry sisältöön", menu="Valikko", lang_label="Kieli",
  nav=[("palvelut", "Palvelut ja hinnat"), ("index#kuukausi", "Näin kuukausi kulkee"), ("yhteys", "Yhteystiedot")],
  book="Varaa tapaaminen",
  t_index="Tase | Tilitoimisto pienyrityksille Kalliossa, Helsingissä",
  d_index="Tase hoitaa pienyritysten kirjanpidon, palkat ja verot kiinteään kuukausihintaan Kalliossa. Kuvitteellinen tilitoimisto, tehty portfoliodemoksi.",
  t_palvelut="Palvelut ja hinnat | Tase, Helsinki",
  d_palvelut="Taseen kirjanpito-, palkanlaskenta- ja tilinpäätöshinnat toiminimelle, osakeyhtiölle ja yhdistykselle. Kuvitteellinen tilitoimisto, portfoliodemo.",
  t_yhteys="Varaa tapaaminen | Tase, Helsinki",
  d_yhteys="Varaa maksuton 30 minuutin tapaaminen Taseen kanssa Kalliossa tai etänä. Kuvitteellinen tilitoimisto, portfoliodemo.",
  h1="Pienyrityksen kirjanpito, hinta tiedossa etukäteen.",
  lead="Tase on kolmen hengen tilitoimisto Kalliossa. Hoidamme toiminimien, osakeyhtiöiden ja yhdistysten kirjanpidon, palkat ja veroilmoitukset. Sinä kuvaat kuitit puhelimella, me teemme loput.",
  cta_prices="Katso kaikki hinnat",
  # calculator
  calc_h="Laske kuukausihinta",
  calc_form="Yritysmuoto",
  forms=[("tmi", "Toiminimi"), ("oy", "Osakeyhtiö"), ("ry", "Yhdistys")],
  calc_receipts="Kuitteja ja laskuja kuukaudessa",
  calc_staff="Palkansaajia",
  calc_less="Yksi vähemmän", calc_more="Yksi lisää",
  calc_vat="Yritys on arvonlisäverorekisterissä",
  line_base="Kirjanpito, {form}", line_incl="sisältää {n} tositetta",
  line_extra="Lisätositteet", line_staff="Palkanlaskenta", line_vat="ALV-ilmoitukset",
  line_total="Yhteensä kuukaudessa", line_vatnote="Hinnat + alv. Tilinpäätös kerran vuodessa erikseen: {close}.",
  per_month="/ kk", calc_cta="Varaa tapaaminen tällä hinnalla",
  receipt_head="Hinta-arvio", receipt_date="Voimassa 2027",
  # month
  month_h="Näin kuukausi kulkee",
  month_lead="Kirjanpito on aikataulu. Kun molemmat tietävät, mitä tapahtuu milloinkin, kenenkään ei tarvitse muistaa eräpäiviä.",
  month=[("1.–5.", "Kuvaat kuitit", "Kuvaat ostokuitit sovelluksella ja tallennat myyntilaskut. Pankkitapahtumat tulevat meille suoraan."),
         ("10.", "Kirjaamme ja täsmäytämme", "Kirjaamme edellisen kuukauden tapahtumat ja kysymme, jos jokin kuitti puuttuu."),
         ("12.", "Ilmoitamme verot", "12. päivä on OmaVeron eräpäivä. Ilmoitamme arvonlisäveron ja työnantajasuoritukset ajoissa, ja saat maksutiedot viestillä."),
         ("15.", "Saat raportin", "Tulos, kassa ja vertailu edelliseen vuoteen yhdellä sivulla, selkokielellä.")],
  # services teaser
  serv_h="Mitä hoidamme",
  serv=[("Kirjanpito", "Juokseva kirjanpito, täsmäytykset ja kuukausiraportti."),
        ("Palkat", "Palkanlaskenta, tulorekisteri-ilmoitukset ja vuosi-ilmoitukset."),
        ("Verot", "ALV-ilmoitukset, ennakkoverot ja veroilmoitus."),
        ("Tilinpäätös", "Tilinpäätös ja yhtiökokouksen pöytäkirja kerran vuodessa.")],
  serv_link="Palvelut ja hinnat tarkemmin",
  # team
  team_h="Kirjanpitäjäsi on aina sama ihminen",
  team_lead="Et soita palvelunumeroon. Saat oman kirjanpitäjän, joka tuntee yrityksesi ja vastaa viestiin samana päivänä.",
  team=[("AL", "Aino Lehtonen", "Toimitusjohtaja, KLT", "Osakeyhtiöt ja tilinpäätökset. Pitänyt kirjaa ravintoloille ja rakennusalalle vuodesta 2011."),
        ("MS", "Mikko Saarinen", "Palkanlaskija", "Palkat, työsuhteet ja tulorekisteri. Puhuu suomea ja ruotsia."),
        ("JV", "Jenna Virta", "Kirjanpitäjä", "Toiminimet ja yhdistykset. Auttaa myös, kun yritys on vasta perusteilla.")],
  quote="Vaihdoin Taseeseen, kun edellisestä tilitoimistosta ei saanut ketään kiinni. Nyt Aino vastaa samana päivänä, ja tiedän joka kuun viidestoista, missä mennään.",
  quote_by="Sanna, kahvilayrittäjä Kalliossa",
  # switching
  switch_h="Tilitoimiston vaihto",
  switch_lead="Vaihto vie yleensä yhden kuukauden. Sinun osuutesi on ensimmäinen kohta.",
  switch=[("Annat valtuuden", "Annat Taseelle valtuuden Suomi.fi-palvelussa. Se vie viisi minuuttia."),
          ("Haemme aineiston", "Pyydämme edelliseltä tilitoimistolta kirjanpidon ja avoimet asiat."),
          ("Jatkamme siitä", "Aloitamme seuraavan kuukauden alusta, eikä yhtään eräpäivää jää väliin.")],
  close_h="Puoli tuntia, ei velvoitteita.",
  close_p="Kerro yrityksestäsi, niin kerromme, mitä kirjanpito maksaa ja mitä siihen kuuluu. Tapaamme toimistolla Kalliossa tai etänä.",
  # palvelut page
  p_h1="Palvelut ja hinnat",
  p_lead="Kuukausihinta koostuu kolmesta asiasta: yritysmuodosta, tositteiden määrästä ja palkansaajista. Kaikki muu on listattu alla, eikä laskulle tule mitään, mitä tällä sivulla ei ole.",
  p_month_h="Kuukausihinnat",
  p_cols=("Palvelu", "Toiminimi", "Osakeyhtiö", "Yhdistys"),
  p_rows=[("Kirjanpito ja kuukausiraportti", "59 €", "129 €", "49 €"),
          ("Tositteita sisältyy", "20", "40", "20"),
          ("Lisätosite", "0,90 €", "0,90 €", "0,90 €"),
          ("ALV-ilmoitukset", "12 €", "sisältyy", "12 €"),
          ("Palkanlaskenta, per palkansaaja", "19 €", "19 €", "19 €")],
  p_year_h="Kerran vuodessa",
  p_year=[("Tilinpäätös, toiminimi", "290 €"), ("Tilinpäätös ja yhtiökokousasiakirjat, osakeyhtiö", "490 €"),
          ("Tilinpäätös, yhdistys", "240 €"), ("Veroilmoitus, toiminimi", "sisältyy tilinpäätökseen")],
  p_once_h="Kertaluonteiset",
  p_once=[("Yrityksen perustaminen ja ilmoitukset", "150 €"), ("Tilitoimiston vaihto", "0 €"),
          ("Henkilön veroilmoitus", "80 €"), ("Muu työ, tunnilta", "75 €")],
  p_note="Hinnat ilman arvonlisäveroa. Hinnat ovat esimerkkejä tätä demoa varten.",
  p_incl_h="Kuukausihintaan sisältyy",
  p_incl=["Kirjanpito-ohjelma ja kuittisovellus, ei erillisiä lisenssejä",
          "Pankkiyhteys, joten tiliotteita ei tarvitse lähettää",
          "Kuukausiraportti joka kuun 15. päivä",
          "Vastaus viestiin samana arkipäivänä",
          "Kysymykset puhelimessa ilman minuuttiveloitusta"],
  faq_h="Kysyttyä",
  faq=[("Pitääkö minun osata kirjanpitoa?", "Ei. Sinun tarvitsee vain kuvata kuitit ja kertoa, jos teet jotain tavallisesta poikkeavaa, kuten ostat auton tai palkkaat ensimmäisen työntekijän."),
       ("Mitä jos kuitteja on jonain kuuna paljon enemmän?", "Lisätositteet laskutetaan sinä kuuna, jona ne kirjataan. Jos määrä kasvaa pysyvästi, sovimme uuden kuukausihinnan, joka on edullisempi."),
       ("Voiko sopimuksen irtisanoa?", "Voi, kuukauden irtisanomisajalla. Luovutamme kirjanpidon uudelle tilitoimistolle maksutta."),
       ("Palveletteko ruotsiksi?", "Kyllä. Mikko hoitaa palkat ja kirjanpidon myös ruotsiksi.")],
  # yhteys page
  y_h1="Varaa maksuton tapaaminen",
  y_lead="Puoli tuntia toimistolla Kalliossa tai videopuhelussa. Käymme läpi yrityksesi, ja saat kirjallisen hinnan sähköpostiisi seuraavana arkipäivänä.",
  f_name="Nimi", f_company="Yrityksen nimi", f_company_hint="Jos yritystä ei vielä ole, jätä tyhjäksi.",
  f_email="Sähköposti", f_phone="Puhelin", f_optional="vapaaehtoinen",
  f_form="Yritysmuoto", f_form_opts=["Toiminimi", "Osakeyhtiö", "Yhdistys", "Ei vielä yritystä"],
  f_where="Missä tavataan", f_where_opts=[("office", "Toimistolla Kalliossa"), ("video", "Videopuhelussa")],
  f_msg="Mitä haluat kysyä", f_msg_hint="Esimerkiksi nykyinen tilitoimisto, liikevaihto tai palkansaajien määrä.",
  f_send="Lähetä pyyntö", f_note="Tämä on demo. Lomake ei lähetä mitään.",
  f_err_name="Kirjoita nimesi.", f_err_email="Kirjoita sähköpostiosoite muodossa nimi@yritys.fi.",
  f_done_h="Kiitos, pyyntö on vastaanotettu.",
  f_done_p="Tässä demossa mitään ei lähetetty. Oikealla sivustolla saisit nyt vahvistuksen sähköpostiisi, ja kirjanpitäjä ehdottaisi aikaa saman päivän aikana.",
  visit_h="Toimisto",
  visit_addr="Fleminginkatu, Kallio<br>00530 Helsinki",
  visit_hours="Maanantaista perjantaihin 8.30–16.30",
  visit_transit="Raitiovaunut 1 ja 9, pysäkki Kaarlenkatu. Sörnäisten metroasemalta on kuusi minuutin kävely.",
  visit_mail="Sähköposti", visit_phone="Puhelin", phone="09 000 0000", phone_tel="+35890000000",
  est_label="Hinta-arviosi", est_change="Muuta arviota", est_line="{form}, {docs} tositetta, {staff} palkansaajaa",
  credits_lead="Kuvat:",
  # photos
  alt_street="Kesäinen katu Kalliossa, keltaiset istutuslaatikot ja pyöräilijöitä",
  cap_street="Toimisto on Fleminginkadulla, Kalliossa. Kahvi on aina valmiina.",
  alt_team="Neljä ihmistä käy papereita läpi pöydän ääressä",
  alt_meeting="Kaksi ihmistä keskustelee kahvikuppien ääressä",
  alt_invoice="Lasku ja kannettava tietokone, jossa on laskutusohjelma",
  f_photos="Kuvat Unsplashista",
  photos=["Katu Kalliossa", "Tapaaminen kahvilla", "Papereiden äärellä", "Lasku ja tietokone"],
  # footer
  foot_addr="Fleminginkatu, Kallio, Helsinki<br>Arkisin 8.30–16.30",
  f_pages="Sivut",
  credit="Suunnitellut ja toteuttanut Julius Nordman, JN Design.",
  fiction="Tase on kuvitteellinen tilitoimisto, tehty portfoliodemoksi. Henkilöt, hinnat ja asiakaslausunto ovat keksittyjä. Lomake ei lähetä mitään.",
  form_names={"tmi": "toiminimi", "oy": "osakeyhtiö", "ry": "yhdistys"},
  close_prices={"tmi": "290 €", "oy": "490 €", "ry": "240 €"},
 ),
 "en": dict(
  html_lang="en", skip="Skip to content", menu="Menu", lang_label="Language",
  nav=[("palvelut", "Services and prices"), ("index#kuukausi", "How a month works"), ("yhteys", "Contact")],
  book="Book a meeting",
  t_index="Tase | Accountants for small businesses in Kallio, Helsinki",
  d_index="Tase does bookkeeping, payroll and tax returns for small businesses in Kallio, Helsinki, for a fixed monthly price. A fictional firm, made as a portfolio demo.",
  t_palvelut="Services and prices | Tase, Helsinki",
  d_palvelut="Bookkeeping, payroll and year-end prices at Tase for sole traders, limited companies and associations. Fictional firm, portfolio demo.",
  t_yhteys="Book a meeting | Tase, Helsinki",
  d_yhteys="Book a free 30-minute meeting with Tase in Kallio or by video. Fictional firm, portfolio demo.",
  h1="Bookkeeping for small businesses, priced before we start.",
  lead="Tase is a three-person accounting firm in Kallio. We do the books, payroll and tax returns for sole traders, limited companies and associations. You photograph the receipts, we do the rest.",
  cta_prices="See all prices",
  calc_h="Work out your monthly price",
  calc_form="Type of business",
  forms=[("tmi", "Sole trader"), ("oy", "Ltd company"), ("ry", "Association")],
  calc_receipts="Receipts and invoices a month",
  calc_staff="Employees on payroll",
  calc_less="One fewer", calc_more="One more",
  calc_vat="The business is VAT registered",
  line_base="Bookkeeping, {form}", line_incl="includes {n} documents",
  line_extra="Extra documents", line_staff="Payroll", line_vat="VAT returns",
  line_total="Total a month", line_vatnote="Prices exclude VAT. Year-end accounts once a year: {close}.",
  per_month="/ month", calc_cta="Book a meeting at this price",
  receipt_head="Price estimate", receipt_date="Valid 2027",
  month_h="How a month works",
  month_lead="Bookkeeping runs on a calendar. When both of us know what happens when, nobody has to remember a deadline.",
  month=[("1st–5th", "You snap your receipts", "Photograph purchase receipts in the app and save your sales invoices. Bank transactions reach us directly."),
         ("10th", "We book and reconcile", "We book last month's transactions and ask if a receipt is missing."),
         ("12th", "We file the taxes", "The 12th is the tax deadline. We file VAT and employer contributions on time, and you get the payment details by message."),
         ("15th", "You get the report", "Profit, cash and a comparison with last year on one page, in plain language.")],
  serv_h="What we take care of",
  serv=[("Bookkeeping", "Ongoing bookkeeping, reconciliations and a monthly report."),
        ("Payroll", "Payslips, Incomes Register filings and annual returns."),
        ("Tax", "VAT returns, prepayments and the annual tax return."),
        ("Year-end", "Annual accounts and the minutes of the annual general meeting.")],
  serv_link="Services and prices in detail",
  team_h="Your accountant is always the same person",
  team_lead="You don't call a helpline. You get your own accountant, who knows your business and answers on the same day.",
  team=[("AL", "Aino Lehtonen", "Managing director, KLT", "Limited companies and year-end accounts. Keeping books for restaurants and builders since 2011."),
        ("MS", "Mikko Saarinen", "Payroll", "Payroll, employment and the Incomes Register. Speaks Finnish and Swedish."),
        ("JV", "Jenna Virta", "Accountant", "Sole traders and associations. Also helps when a business is still being set up.")],
  quote="I moved to Tase when I couldn't reach anyone at my old accountants. Now Aino replies the same day, and on the 15th of every month I know where I stand.",
  quote_by="Sanna, runs a café in Kallio",
  switch_h="Switching accountants",
  switch_lead="Switching usually takes one month. Your part is the first step.",
  switch=[("You authorise us", "Give Tase authorisation in the Suomi.fi service. It takes five minutes."),
          ("We collect the books", "We ask your previous accountant for the books and anything still open."),
          ("We carry on", "We start from the beginning of the next month, and no deadline is missed.")],
  close_h="Half an hour, no commitment.",
  close_p="Tell us about your business and we'll tell you what bookkeeping costs and what's included. We meet at the office in Kallio or by video.",
  p_h1="Services and prices",
  p_lead="The monthly price is made of three things: the type of business, the number of documents and the people on payroll. Everything else is listed below, and nothing appears on the invoice that isn't on this page.",
  p_month_h="Monthly prices",
  p_cols=("Service", "Sole trader", "Limited company", "Association"),
  p_rows=[("Bookkeeping and monthly report", "€59", "€129", "€49"),
          ("Documents included", "20", "40", "20"),
          ("Extra document", "€0.90", "€0.90", "€0.90"),
          ("VAT returns", "€12", "included", "€12"),
          ("Payroll, per employee", "€19", "€19", "€19")],
  p_year_h="Once a year",
  p_year=[("Year-end accounts, sole trader", "€290"), ("Year-end accounts and AGM documents, limited company", "€490"),
          ("Year-end accounts, association", "€240"), ("Tax return, sole trader", "included in year-end")],
  p_once_h="One-off",
  p_once=[("Setting up a company and registrations", "€150"), ("Switching accountants", "€0"),
          ("Personal tax return", "€80"), ("Other work, per hour", "€75")],
  p_note="Prices exclude VAT. They are examples made for this demo.",
  p_incl_h="Included in the monthly price",
  p_incl=["Accounting software and the receipt app, no extra licences",
          "A bank feed, so you never send statements",
          "A monthly report on the 15th",
          "Replies on the same working day",
          "Questions by phone, never billed by the minute"],
  faq_h="Questions",
  faq=[("Do I need to know accounting?", "No. You only photograph receipts and tell us when something unusual happens, like buying a car or hiring your first employee."),
       ("What if one month has many more receipts?", "Extra documents are billed in the month they are booked. If the volume grows for good, we agree a new monthly price that works out cheaper."),
       ("Can I cancel?", "Yes, with one month's notice. We hand the books to your new accountant free of charge."),
       ("Do you work in Swedish?", "Yes. Mikko does payroll and bookkeeping in Swedish as well.")],
  y_h1="Book a free meeting",
  y_lead="Half an hour at the office in Kallio or on a video call. We go through your business, and you get a written price by email the next working day.",
  f_name="Name", f_company="Company name", f_company_hint="If you haven't set up a company yet, leave this empty.",
  f_email="Email", f_phone="Phone", f_optional="optional",
  f_form="Type of business", f_form_opts=["Sole trader", "Limited company", "Association", "No company yet"],
  f_where="Where to meet", f_where_opts=[("office", "At the office in Kallio"), ("video", "On a video call")],
  f_msg="What would you like to ask", f_msg_hint="For example your current accountant, turnover or number of employees.",
  f_send="Send request", f_note="This is a demo. The form sends nothing.",
  f_err_name="Enter your name.", f_err_email="Enter an email address like name@company.fi.",
  f_done_h="Thanks, your request is in.",
  f_done_p="Nothing was sent in this demo. On a real site you would now get a confirmation by email, and an accountant would suggest a time the same day.",
  visit_h="The office",
  visit_addr="Fleminginkatu, Kallio<br>00530 Helsinki",
  visit_hours="Monday to Friday 8.30–16.30",
  visit_transit="Trams 1 and 9, stop Kaarlenkatu. Six minutes' walk from Sörnäinen metro station.",
  visit_mail="Email", visit_phone="Phone", phone="09 000 0000", phone_tel="+35890000000",
  est_label="Your estimate", est_change="Change estimate", est_line="{form}, {docs} documents, {staff} employees",
  credits_lead="Photos:",
  alt_street="A summer street in Kallio with yellow planters and people on bikes",
  cap_street="The office is on Fleminginkatu in Kallio. The coffee is always on.",
  alt_team="Four people going through papers at a table",
  alt_meeting="Two people talking over coffee",
  alt_invoice="An invoice next to a laptop showing invoicing software",
  f_photos="Photos on Unsplash",
  photos=["A street in Kallio", "Meeting over coffee", "Going through papers", "Invoice and laptop"],
  foot_addr="Fleminginkatu, Kallio, Helsinki<br>Weekdays 8.30–16.30",
  f_pages="Pages",
  credit="Designed and built by Julius Nordman, JN Design.",
  fiction="Tase is a fictional accounting firm, made as a portfolio demo. The people, prices and client quote are invented. The form sends nothing.",
  form_names={"tmi": "sole trader", "oy": "limited company", "ry": "association"},
  close_prices={"tmi": "€290", "oy": "€490", "ry": "€240"},
 ),
}

PRICES = {"tmi": (59, 20, 12), "oy": (129, 40, 0), "ry": (49, 20, 12)}  # base, included docs, VAT returns
EXTRA, STAFF = 0.90, 19


def lang_prefix(lang):
    return "" if lang == "fi" else "en/"


def href(lang, target, from_lang):
    """Link from a page in from_lang to target (e.g. 'palvelut' or 'index#kuukausi') in lang."""
    page, _, frag = target.partition("#")
    up = "../" if from_lang != "fi" else ""
    return f"{up}{lang_prefix(lang)}{page}.html" + (f"#{frag}" if frag else "")


def money(v, lang):
    if lang == "fi":
        s = f"{v:,.2f}".replace(",", " ").replace(".", ",")
        return s.replace(",00", "") + " €" if s.endswith(",00") else s + " €"
    s = f"{v:,.2f}"
    return "€" + (s[:-3] if s.endswith(".00") else s)


PHOTO_URLS = [
    "https://unsplash.com/photos/people-cycling-on-a-sunny-city-street-with-trees-x_eFvZOD2SU",
    "https://unsplash.com/photos/un-homme-et-une-femme-assis-a-une-table-en-train-de-parler-2Hpy2ccF5EA",
    "https://unsplash.com/photos/people-reviewing-documents-in-workspace-wR56AUlEsE4",
    "https://unsplash.com/photos/a-person-sitting-at-a-desk-with-a-laptop-and-papers-YDe0nOZyLHI",
]
ASPECT = {"street": (1800, 818), "meeting": (1800, 1385), "team": (1800, 1200), "invoice": (1800, 1200)}


def img(lang, name, alt, sizes, eager=False):
    up = "../" if lang != "fi" else ""
    w, h = ASPECT[name]
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img src="{up}assets/img/{name}-1800.jpg" srcset="{up}assets/img/{name}-900.jpg 900w, '
            f'{up}assets/img/{name}-1800.jpg 1800w" sizes="{sizes}" width="{w}" height="{h}" alt="{alt}" {load} decoding="async">')


def head(t, lang, page):
    up = "../" if lang != "fi" else ""
    alts = "\n".join(
        f'  <link rel="alternate" hreflang="{l}" href="{DOMAIN}{lang_prefix(l)}{"" if page == "index" else page + ".html"}">'
        for l in LANGS)
    return f"""<!doctype html>
<html lang="{t['html_lang']}" class="no-js">
<head>
  <!-- Google tag -->
  <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-56Q3VSSV"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{t['t_' + page]}</title>
  <meta name="description" content="{t['d_' + page]}">
  <meta name="author" content="Julius Nordman, JN Design">
  <meta name="theme-color" content="#f3f5f1">
{alts}
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%23182a47'/%3E%3Cpath d='M5 7h14M5 12h14M12 12v6' fill='none' stroke='%23f3d74b' stroke-width='2.4'/%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:ital,wght@0,400..800;1,400..600&display=swap">
  <link rel="stylesheet" href="{up}assets/css/style.css?v={VER}">
  <script>document.documentElement.classList.remove("no-js")</script>
  <script defer src="{up}assets/js/main.js?v={VER}"></script>
</head>"""


def header(t, lang, page):
    items = []
    for target, label in t["nav"]:
        cur = ' aria-current="page"' if target == page else ""
        items.append(f'<li><a href="{href(lang, target, lang)}"{cur}>{label}</a></li>')
    langs = "".join(
        f'<a href="{href(l, page, lang)}" lang="{l}" hreflang="{l}"'
        f'{" aria-current=\"true\"" if l == lang else ""}>{l.upper()}</a>' for l in LANGS)
    return f"""<body data-lang="{lang}">
  <a class="skip-link" href="#main">{t['skip']}</a>
  <header class="site-header">
    <div class="wrap site-header__inner">
      <a class="wordmark" href="{href(lang, 'index', lang)}">{MARK}Tase</a>
      <nav id="site-nav" class="site-nav" aria-label="{t['menu']}">
        <ul>
          {chr(10).join('          ' + i for i in items).strip()}
          <li class="site-nav__book"><a class="btn btn--ink" href="{href(lang, 'yhteys', lang)}">{t['book']}</a></li>
        </ul>
      </nav>
      <nav class="lang" aria-label="{t['lang_label']}">{langs}</nav>
      <a class="btn btn--ink btn--small site-header__cta" href="{href(lang, 'yhteys', lang)}">{t['book']}</a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="menu-toggle__bars" aria-hidden="true"></span>
        <span class="visually-hidden">{t['menu']}</span>
      </button>
    </div>
  </header>
"""


def footer(t, lang):
    links = "\n".join(f'          <li><a href="{href(lang, tg, lang)}">{lb}</a></li>' for tg, lb in t["nav"])
    return f"""  <footer class="site-footer">
    <div class="wrap site-footer__grid">
      <div>
        <a class="wordmark" href="{href(lang, 'index', lang)}">{MARK}Tase</a>
        <p>{t['foot_addr']}<br><a href="tel:{t['phone_tel']}">{t['phone']}</a></p>
      </div>
      <div>
        <h2>{t['f_pages']}</h2>
        <ul>
{links}
        </ul>
      </div>
      <div class="site-footer__fiction">
        <p>{t['fiction']}</p>
        <p class="site-footer__credits">{t['credits_lead']} {', '.join(f'<a href="{u}">{n}</a>' for u, n in zip(PHOTO_URLS, t['photos']))} (Unsplash)</p>
        <p><a href="https://jnwebdesign.com/">{t['credit']}</a></p>
      </div>
    </div>
  </footer>
</body>
</html>
"""


def calculator(t, lang):
    """The receipt-style price calculator. The static HTML shows the default
    (limited company, 60 documents, 1 employee, VAT registered); main.js keeps it live."""
    form, docs, staff = "oy", 60, 1
    base, incl, vat = PRICES[form]
    extra = max(0, docs - incl) * EXTRA
    total = base + extra + staff * STAFF + vat
    radios = "\n".join(
        f'            <label class="seg__opt"><input type="radio" name="form" value="{k}"{" checked" if k == form else ""}><span>{lb}</span></label>'
        for k, lb in t["forms"])
    close = ", ".join(f"{t['form_names'][k]} {t['close_prices'][k]}" for k in ("tmi", "oy", "ry"))
    names = t["form_names"]
    data = (f'data-names=\'{{"tmi":"{names["tmi"]}","oy":"{names["oy"]}","ry":"{names["ry"]}"}}\' '
            f'data-base="{t["line_base"]}" data-incl="{t["line_incl"]}"')
    return f"""        <form class="calc" id="calc" aria-labelledby="calc-h" {data}>
          <h2 id="calc-h" class="calc__title">{t['calc_h']}</h2>
          <fieldset class="seg">
            <legend>{t['calc_form']}</legend>
{radios}
          </fieldset>
          <div class="field-range">
            <label for="docs">{t['calc_receipts']}</label>
            <output id="docs-out" for="docs">{docs}</output>
            <input type="range" id="docs" name="docs" min="0" max="300" step="5" value="{docs}">
          </div>
          <div class="stepper">
            <span class="stepper__label" id="staff-label">{t['calc_staff']}</span>
            <div class="stepper__ctrl" role="group" aria-labelledby="staff-label">
              <button type="button" data-step="-1" aria-label="{t['calc_less']}">&minus;</button>
              <input type="number" id="staff" name="staff" min="0" max="50" value="{staff}" inputmode="numeric" aria-labelledby="staff-label">
              <button type="button" data-step="1" aria-label="{t['calc_more']}">+</button>
            </div>
          </div>
          <label class="check"><input type="checkbox" name="vat" id="vat" checked><span>{t['calc_vat']}</span></label>

          <div class="receipt" aria-live="polite">
            <div class="receipt__head"><span>Tase</span><span>{t['receipt_head']}</span></div>
            <dl class="receipt__lines">
              <div><dt><span data-line="base">{t['line_base'].format(form=names[form])}</span><small data-line="incl">{t['line_incl'].format(n=incl)}</small></dt><dd data-amt="base">{money(base, lang)}</dd></div>
              <div data-row="extra"><dt>{t['line_extra']} <small data-line="extra-n">{max(0, docs - incl)} &times; {money(EXTRA, lang)}</small></dt><dd data-amt="extra">{money(extra, lang)}</dd></div>
              <div data-row="staff"><dt>{t['line_staff']} <small data-line="staff-n">{staff} &times; {money(STAFF, lang)}</small></dt><dd data-amt="staff">{money(staff * STAFF, lang)}</dd></div>
              <div data-row="vat"><dt>{t['line_vat']}</dt><dd data-amt="vat">{money(vat, lang) if vat else ('sisältyy' if lang == 'fi' else 'included')}</dd></div>
            </dl>
            <p class="receipt__total"><span>{t['line_total']}</span><strong data-amt="total">{money(total, lang)}</strong></p>
            <p class="receipt__note">{t['line_vatnote'].format(close=close)}</p>
          </div>
          <a class="btn btn--ink calc__cta" id="calc-cta" href="{href(lang, 'yhteys', lang)}?form=oy&amp;docs=60&amp;staff=1&amp;vat=1">{t['calc_cta']}</a>
        </form>"""


def page_index(t, lang):
    month = "\n".join(
        f"""          <li class="month__step">
            <p class="month__date">{d}</p>
            <h3>{h}</h3>
            <p>{p}</p>
          </li>""" for d, h, p in t["month"])
    serv = "\n".join(f"            <li><h3>{h}</h3><p>{p}</p></li>" for h, p in t["serv"])
    team = "\n".join(
        f"""          <li class="person">
            <span class="person__mono" aria-hidden="true">{ini}</span>
            <h3>{n}</h3>
            <p class="person__role">{r}</p>
            <p>{p}</p>
          </li>""" for ini, n, r, p in t["team"])
    switch = "\n".join(f"            <li><h3>{h}</h3><p>{p}</p></li>" for h, p in t["switch"])
    return f"""  <main id="main">
    <section class="hero" aria-labelledby="hero-title">
      <div class="wrap hero__grid">
        <div class="hero__text">
          <h1 id="hero-title">{t['h1']}</h1>
          <p class="hero__lead">{t['lead']}</p>
          <p class="hero__actions">
            <a class="btn btn--ink" href="{href(lang, 'yhteys', lang)}">{t['book']}</a>
            <a class="btn btn--line" href="{href(lang, 'palvelut', lang)}">{t['cta_prices']}</a>
          </p>
        </div>
{calculator(t, lang)}
      </div>
    </section>

    <figure class="band">
      {img(lang, 'street', t['alt_street'], '100vw')}
      <figcaption class="wrap">{t['cap_street']}</figcaption>
    </figure>

    <section class="section month" id="kuukausi" aria-labelledby="month-h">
      <div class="wrap">
        <div class="section__head">
          <h2 id="month-h">{t['month_h']}</h2>
          <p>{t['month_lead']}</p>
        </div>
        <ol class="month__list">
{month}
        </ol>
      </div>
    </section>

    <section class="section serv" aria-labelledby="serv-h">
      <div class="wrap">
        <h2 id="serv-h">{t['serv_h']}</h2>
        <div>
          <ul class="serv__list serv__list--row">
{serv}
          </ul>
          <a class="link" href="{href(lang, 'palvelut', lang)}">{t['serv_link']}</a>
        </div>
      </div>
    </section>

    <section class="section team" aria-labelledby="team-h">
      <div class="wrap">
        <div class="section__head">
          <h2 id="team-h">{t['team_h']}</h2>
          <p>{t['team_lead']}</p>
        </div>
        <figure class="team__photo">{img(lang, 'team', t['alt_team'], '(max-width: 1240px) 100vw, 1180px')}</figure>
        <ul class="team__list">
{team}
        </ul>
        <figure class="quote">
          <blockquote><p>{t['quote']}</p></blockquote>
          <figcaption>{t['quote_by']}</figcaption>
        </figure>
      </div>
    </section>

    <section class="section switch" aria-labelledby="switch-h">
      <div class="wrap switch__grid">
        <div>
          <h2 id="switch-h">{t['switch_h']}</h2>
          <p>{t['switch_lead']}</p>
        </div>
        <ol class="switch__list">
{switch}
        </ol>
      </div>
    </section>

    <section class="close close--photo" aria-labelledby="close-h">
      <div class="wrap close__grid">
        <div class="close__inner">
          <h2 id="close-h">{t['close_h']}</h2>
          <p>{t['close_p']}</p>
          <a class="btn btn--marker" href="{href(lang, 'yhteys', lang)}">{t['book']}</a>
        </div>
        {img(lang, 'meeting', t['alt_meeting'], '(max-width: 960px) 100vw, 560px')}
      </div>
    </section>
  </main>
"""


def page_palvelut(t, lang):
    c = t["p_cols"]
    rows = "\n".join(
        f'              <tr><th scope="row">{r[0]}</th><td data-col="{c[1]}">{r[1]}</td><td data-col="{c[2]}">{r[2]}</td><td data-col="{c[3]}">{r[3]}</td></tr>'
        for r in t["p_rows"])

    cards = "\n".join(
        f"""          <section class="pcard" aria-label="{c[i]}">
            <h3>{c[i]}</h3>
            <dl class="plist">
{chr(10).join(f'              <div><dt>{r[0]}</dt><dd>{r[i]}</dd></div>' for r in t["p_rows"])}
            </dl>
          </section>""" for i in (1, 2, 3))

    def plist(items):
        return "\n".join(f"            <div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in items)

    incl = "\n".join(f"            <li>{i}</li>" for i in t["p_incl"])
    faq = "\n".join(f"          <details><summary>{q}</summary><p>{a}</p></details>" for q, a in t["faq"])
    return f"""  <main id="main">
    <section class="page-head">
      <div class="wrap page-head__grid">
        <div>
          <h1>{t['p_h1']}</h1>
          <p class="hero__lead">{t['p_lead']}</p>
        </div>
        {img(lang, 'invoice', t['alt_invoice'], '(max-width: 960px) 100vw, 520px', eager=True)}
      </div>
    </section>

    <section class="section prices" aria-labelledby="pm-h">
      <div class="wrap">
        <h2 id="pm-h">{t['p_month_h']}</h2>
        <div class="table-wrap">
          <table class="ptable">
            <thead><tr><th scope="col">{c[0]}</th><th scope="col">{c[1]}</th><th scope="col">{c[2]}</th><th scope="col">{c[3]}</th></tr></thead>
            <tbody>
{rows}
            </tbody>
          </table>
        </div>
        <div class="pcards">
{cards}
        </div>
        <div class="prices__grid">
          <div>
            <h2>{t['p_year_h']}</h2>
            <dl class="plist">
{plist(t['p_year'])}
            </dl>
          </div>
          <div>
            <h2>{t['p_once_h']}</h2>
            <dl class="plist">
{plist(t['p_once'])}
            </dl>
          </div>
        </div>
        <p class="prices__note">{t['p_note']}</p>
      </div>
    </section>

    <section class="section incl" aria-labelledby="incl-h">
      <div class="wrap serv__grid">
        <h2 id="incl-h">{t['p_incl_h']}</h2>
        <ul class="ticks">
{incl}
        </ul>
      </div>
    </section>

    <section class="section faq" aria-labelledby="faq-h">
      <div class="wrap serv__grid">
        <h2 id="faq-h">{t['faq_h']}</h2>
        <div class="faq__list">
{faq}
        </div>
      </div>
    </section>

    <section class="close" aria-labelledby="close-h">
      <div class="wrap close__inner">
        <h2 id="close-h">{t['close_h']}</h2>
        <p>{t['close_p']}</p>
        <a class="btn btn--marker" href="{href(lang, 'yhteys', lang)}">{t['book']}</a>
      </div>
    </section>
  </main>
"""


def page_yhteys(t, lang):
    keys = ["tmi", "oy", "ry", "none"]
    opts = "\n".join(
        f'            <label class="seg__opt"><input type="radio" name="form" value="{k}"{" checked" if k == "tmi" else ""}><span>{o}</span></label>'
        for k, o in zip(keys, t["f_form_opts"]))
    names = t["form_names"]
    where = "\n".join(
        f'            <label class="seg__opt"><input type="radio" name="where" value="{v}"{" checked" if i == 0 else ""}><span>{lb}</span></label>'
        for i, (v, lb) in enumerate(t["f_where_opts"]))
    return f"""  <main id="main">
    <section class="page-head">
      <div class="wrap">
        <h1>{t['y_h1']}</h1>
        <p class="hero__lead">{t['y_lead']}</p>
      </div>
    </section>

    <section class="book">
      <div class="wrap book__grid">
        <div>
          <div class="estimate" id="estimate" hidden data-line="{t['est_line']}" data-names='{{"tmi":"{names["tmi"]}","oy":"{names["oy"]}","ry":"{names["ry"]}"}}'>
            <p class="estimate__label">{t['est_label']}</p>
            <p class="estimate__total"><strong data-est="total"></strong> {t['per_month']}</p>
            <p class="estimate__line" data-est="line"></p>
            <a class="link" href="{href(lang, 'index', lang)}#calc">{t['est_change']}</a>
          </div>
          <form id="book-form" class="form" novalidate data-err-name="{t['f_err_name']}" data-err-email="{t['f_err_email']}">
            <input type="hidden" name="estimate" id="f-estimate">
            <div class="field">
              <label for="f-name">{t['f_name']}</label>
              <input id="f-name" name="name" autocomplete="name" required aria-describedby="f-name-err">
              <p class="field__err" id="f-name-err" hidden></p>
            </div>
            <div class="field">
              <label for="f-company">{t['f_company']}</label>
              <input id="f-company" name="company" autocomplete="organization" aria-describedby="f-company-hint">
              <p class="field__hint" id="f-company-hint">{t['f_company_hint']}</p>
            </div>
            <div class="field-row">
              <div class="field">
                <label for="f-email">{t['f_email']}</label>
                <input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="f-email-err">
                <p class="field__err" id="f-email-err" hidden></p>
              </div>
              <div class="field">
                <label for="f-phone">{t['f_phone']} <span class="field__opt">({t['f_optional']})</span></label>
                <input id="f-phone" name="phone" type="tel" autocomplete="tel">
              </div>
            </div>
            <fieldset class="seg seg--four">
              <legend>{t['f_form']}</legend>
{opts}
            </fieldset>
            <fieldset class="seg seg--wide">
              <legend>{t['f_where']}</legend>
{where}
            </fieldset>
            <div class="field">
              <label for="f-msg">{t['f_msg']} <span class="field__opt">({t['f_optional']})</span></label>
              <textarea id="f-msg" name="msg" rows="4" aria-describedby="f-msg-hint"></textarea>
              <p class="field__hint" id="f-msg-hint">{t['f_msg_hint']}</p>
            </div>
            <div class="form__actions">
              <button class="btn btn--ink" type="submit">{t['f_send']}</button>
              <p class="field__hint">{t['f_note']}</p>
            </div>
          </form>
          <div id="book-done" class="form-done" tabindex="-1" hidden>
            <h2>{t['f_done_h']}</h2>
            <p>{t['f_done_p']}</p>
          </div>
        </div>
        <aside class="visit" aria-labelledby="visit-h">
          {img(lang, 'meeting', t['alt_meeting'], '(max-width: 960px) 100vw, 440px')}
          <h2 id="visit-h">{t['visit_h']}</h2>
          <p class="visit__addr">{t['visit_addr']}</p>
          <p>{t['visit_hours']}</p>
          <p>{t['visit_transit']}</p>
          <p>{t['visit_phone']}: <a href="tel:{t['phone_tel']}">{t['phone']}</a><br>{t['visit_mail']}: <a href="mailto:hei@tase.example">hei@tase.example</a></p>
        </aside>
      </div>
    </section>
  </main>
"""


BUILD = {"index": page_index, "palvelut": page_palvelut, "yhteys": page_yhteys}

if __name__ == "__main__":
    for lang in LANGS:
        t = T[lang]
        d = ROOT / lang_prefix(lang)
        d.mkdir(parents=True, exist_ok=True)
        for page in PAGES:
            html = head(t, lang, page) + "\n" + header(t, lang, page) + "\n" + BUILD[page](t, lang) + "\n" + footer(t, lang)
            (d / f"{page}.html").write_text(html, encoding="utf-8", newline="\n")
    print("built", len(LANGS) * len(PAGES), "Tase pages")
