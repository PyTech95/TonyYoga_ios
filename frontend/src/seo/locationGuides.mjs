// Location content written by hand: one guide per country and one local paragraph per city.
// Used by seoData.mjs (city and country pages), the pre-render script (HTML Google and AI
// assistants read) and the sitemap. Facts only — nothing here should be invented: time
// differences come from the time zones, Tony's history from FOUNDER in seoData.mjs, the Italy
// championship from the project notes (17th IYSF World Championship, 4–6 Dec 2026).
// Admin → SEO & Google → Locations can replace a city's paragraph with its own note.

// Extra cities in the countries TonYoga markets most (Dec 2026): slug, city, country code,
// region, IANA time zone, lat, lon.
export const EXTRA_CITIES = [
  ["granada", "Granada", "ES", "europe", "Europe/Madrid", 37.1773, -3.5986],
  ["bilbao", "Bilbao", "ES", "europe", "Europe/Madrid", 43.263, -2.935],
  ["palma", "Palma de Mallorca", "ES", "europe", "Europe/Madrid", 39.5696, 2.6502],
  ["alicante", "Alicante", "ES", "europe", "Europe/Madrid", 38.3452, -0.481],
  ["birmingham", "Birmingham", "GB", "europe", "Europe/London", 52.4862, -1.8904],
  ["bristol", "Bristol", "GB", "europe", "Europe/London", 51.4545, -2.5879],
  ["glasgow", "Glasgow", "GB", "europe", "Europe/London", 55.8642, -4.2518],
  ["brighton", "Brighton", "GB", "europe", "Europe/London", 50.8225, -0.1372],
  ["cork", "Cork", "IE", "europe", "Europe/Dublin", 51.8985, -8.4756],
  ["galway", "Galway", "IE", "europe", "Europe/Dublin", 53.2707, -9.0568],
  ["florence", "Florence", "IT", "europe", "Europe/Rome", 43.7696, 11.2558],
  ["naples", "Naples", "IT", "europe", "Europe/Rome", 40.8518, 14.2681],
  ["turin", "Turin", "IT", "europe", "Europe/Rome", 45.0703, 7.6869],
  ["bologna", "Bologna", "IT", "europe", "Europe/Rome", 44.4949, 11.3426],
  ["lyon", "Lyon", "FR", "europe", "Europe/Paris", 45.764, 4.8357],
  ["marseille", "Marseille", "FR", "europe", "Europe/Paris", 43.2965, 5.3698],
  ["nice", "Nice", "FR", "europe", "Europe/Paris", 43.7102, 7.262],
  ["bordeaux", "Bordeaux", "FR", "europe", "Europe/Paris", 44.8378, -0.5792],
  ["toulouse", "Toulouse", "FR", "europe", "Europe/Paris", 43.6047, 1.4442],
  ["porto", "Porto", "PT", "europe", "Europe/Lisbon", 41.1579, -8.6291],
  ["faro", "Faro", "PT", "europe", "Europe/Lisbon", 37.0194, -7.9304],
];

// One paragraph per city, written for that city. Shown after the opening line of the page.
export const CITY_NOTES = {
  // Spain
  malaga: "Tony lives and teaches in Málaga, so this is the one city where the live schedule needs no converting at all and a retreat is a local trip rather than a flight.",
  marbella: "Marbella is under an hour along the coast from Málaga by car, close enough to come to a retreat day by day. Many people here split the year between Spain and northern Europe, and the Video Library travels with you.",
  madrid: "From Madrid, Málaga is under three hours on the high-speed train, which turns a retreat into an easy long weekend. Madrid's late evenings suit the recordings: practise after work, while the city is only starting dinner.",
  barcelona: "Barcelona shares Málaga's clock, so a live class starts here at exactly the time printed on the schedule. Practising at home also means no journey across the city before or after class.",
  valencia: "Valencia sits on the same Mediterranean coast as Málaga and on the same time. The website and app are fully in Spanish, so anyone in the family who prefers Spanish can find their way around.",
  seville: "Seville is around two hours by road from Tony's base, and its summers are among the hottest in Europe — a home practice at dawn or late in the evening avoids the heat of the day.",
  granada: "Granada is about an hour and a half by road from Málaga, so the retreats are a short trip. In winter, when the Sierra Nevada keeps the mornings cold, the online classes keep the practice going indoors.",
  bilbao: "Bilbao is at the other end of Spain from Málaga, on the Atlantic side, but on the same clock. The rainy Basque winter is a good season to build a daily home practice with the on-demand videos.",
  palma: "Palma de Mallorca keeps mainland Spanish time, so the live schedule reads the same as in Málaga. In the busy island summer, an early-morning class at home before the heat is the one that lasts.",
  alicante: "Alicante, on the Costa Blanca, is on the same clock as Málaga. Many residents here come from the UK and northern Europe; the classes are taught in English and the website switches between fourteen languages.",
  // United Kingdom
  london: "London is one hour behind Málaga all year round, because the UK and Spain change their clocks on the same weekends — a 7 pm class in Málaga starts at 6 pm in London.",
  manchester: "Manchester is one hour behind Málaga all year. Practising at home suits a city where getting to a studio through the rain is often the hardest part of the class.",
  edinburgh: "Edinburgh's winter mornings are short and dark; a recorded class lets you practise when your day starts rather than when a studio opens. The time difference with Málaga is one hour all year.",
  birmingham: "Birmingham is one hour behind Málaga, like the rest of the UK. Starting with Core 26 2.0 at home builds the base before you join Tony live.",
  bristol: "Bristol is one hour behind Málaga all year. The beginner sequence, Core 26 2.0, takes about 45 minutes, so it fits before work as easily as after it.",
  glasgow: "Glasgow is one hour behind Málaga. A long Scottish winter is a good time to start a daily home practice with the Video Library — and to save a retreat in Andalusia for the sun.",
  brighton: "Brighton is one hour behind Málaga and a short trip from Gatwick for a retreat in Spain. On the coast, the morning practice before the day begins is the habit that sticks.",
  // Ireland
  dublin: "Dublin and Málaga are one hour apart all year. Classes are taught in English, and Irish students often pair a winter of online practice with a retreat in the sun.",
  cork: "Cork is one hour behind Málaga, like the rest of Ireland. The recordings let you practise at any hour, and the classes are taught in English.",
  galway: "On Ireland's west coast, Galway is one hour behind Málaga. Wet Atlantic winters make a home practice with the Video Library the easiest habit to keep.",
  // France
  paris: "Paris is on the same time as Málaga, so the live schedule needs no conversion. The website and app are available in French; the classes are taught in English and every posture is demonstrated.",
  lyon: "Lyon shares Málaga's time zone. If you are new to the practice, start with Core 26 2.0 — 26 postures in about 45 minutes — and add a live class once a week.",
  marseille: "Marseille and Málaga sit on the same Mediterranean and the same clock. Core 40 2.0 is a good next step for anyone who already knows a standing series.",
  nice: "Nice is on Málaga's time. If you move between the Côte d'Azur and other cities, the app keeps your programs and progress, so the practice continues wherever you are.",
  bordeaux: "Bordeaux is on the same time as Málaga, on the Atlantic side of France. You can start with the recordings and move to live classes when you want Tony's corrections.",
  toulouse: "Toulouse is close to the Pyrenees and the Spanish border, on the same clock as Málaga. Spain is just across the mountains: a retreat in Andalusia is the natural next step after a season of online practice.",
  // Italy
  rome: "Rome shares Málaga's clock. Tony was in Italy in December 2026 for the 17th IYSF World Championship of Yogasana Sports; the online classes keep that connection going from Rome.",
  milan: "Milan runs on the same clock as Málaga. After a long working day, the recordings let you start class the moment you get home — no commute to a studio — and the website and app are in Italian.",
  florence: "Florence is on Málaga time. The on-demand videos let you practise at home in the quiet of the early morning, before the city fills with visitors.",
  naples: "Naples is in Campania, the region where Tony attended the 2026 IYSF World Championship of Yogasana Sports in Marina di Camerota. The live classes run on the same clock as Naples.",
  turin: "Turin shares Málaga's time zone, so the schedule reads the same. Start with Core 26 2.0 if you are new, or with the original Yoga Challenge 2 if you already know the 26 postures.",
  bologna: "Bologna is a university city on the same clock as Málaga. The 45-minute Core 26 2.0 fits between lectures as easily as after a working day.",
  // Portugal
  lisbon: "Lisbon is one hour behind Málaga all year, the same as London. The website and app are available in Portuguese, and Andalusia is close enough for a retreat.",
  porto: "Porto keeps Portuguese time, one hour behind Málaga. On the Atlantic coast the winters are mild and wet — a good season for a steady home practice.",
  faro: "Faro, in the Algarve, is the Portuguese city nearest to Andalusia: one hour behind Málaga and a few hours along the coast road from a retreat.",
  // Rest of Europe
  berlin: "Berlin is on the same time as Málaga. Long grey winters make a regular home practice worth having, and a retreat in Andalusia is its warm counterpart.",
  munich: "Munich shares Málaga's clock. If you already run, ski or climb, the standing series of Core 26 2.0 is a good complement for balance and flexibility.",
  hamburg: "Hamburg is on Málaga time. The recordings give you a fixed time to practise every day, whatever the weather on the Elbe.",
  amsterdam: "Amsterdam keeps Málaga's clock. In a city where most people cycle to work, a 45-minute session of Core 26 2.0 at home before the ride is an easy way to fit the practice in; the website and app also speak Dutch.",
  brussels: "Brussels is on Málaga's clock. Like Belgium itself, the website and app speak both Dutch and French; the classes are in English.",
  zurich: "Zurich shares Málaga's time zone. The website and app are available in German, French and Italian — Switzerland's three largest languages.",
  vienna: "Vienna shares Málaga's clock. Its cold, clear winters are a good season to begin: start with the 26-posture beginner sequence at home and join a live class once the postures feel familiar.",
  copenhagen: "Copenhagen keeps Central European Time, the same as Málaga. In the dark Danish winter, a daily practice with the Video Library is easy to keep at home.",
  stockholm: "Stockholm is on the same clock as Málaga. Long winter nights make a regular indoor practice valuable, and the Scandinavian summer is a good time for a retreat in Spain.",
  oslo: "Oslo is on the same time as Málaga, so the live schedule needs no conversion — only the weather is different.",
  warsaw: "Warsaw is on Málaga time, so the live classes need no conversion. Polish speakers can use the website and app in Polish while following Tony's instructions in English.",
  prague: "Prague shares Málaga's time zone. If you are new to yoga, begin with Core 26 2.0 at home; the live classes add Tony's corrections.",
  // United States
  "new-york": "New York is six hours behind Málaga, so a 6 pm class in Málaga starts at noon in Manhattan — a lunch-break practice. The recordings cover the rest of the week.",
  "los-angeles": "Los Angeles is nine hours behind Málaga: a 6 pm class in Málaga starts at 9 am in LA. Tony taught for many years in California before moving to Spain.",
  "san-francisco": "The original Yoga Challenge videos were filmed in San Francisco, so this practice has a history in the city. San Francisco is nine hours behind Málaga.",
  "san-diego": "San Diego is nine hours behind Málaga. With the Video Library you can practise the original Yoga Challenge series, recorded in California, at any time of day.",
  seattle: "Seattle is nine hours behind Málaga. Through the wet Pacific Northwest winter, a home practice with the recordings is easier to keep than a trip to a studio.",
  portland: "Portland is on Pacific time, nine hours behind Málaga. Start with Core 26 2.0 — about 45 minutes — and join a live class when the timing works for you.",
  "las-vegas": "Las Vegas is on Pacific time, nine hours behind Málaga. In the desert summer, practising indoors early in the morning is the sensible choice, and the recordings make that possible.",
  phoenix: "Arizona does not change its clocks, so Phoenix is eight hours behind Málaga in winter and nine in summer. This page converts every live class for you.",
  denver: "Denver is eight hours behind Málaga. The recordings let you practise after a day in the mountains as easily as before work.",
  austin: "Austin is seven hours behind Málaga: a 6 pm class in Málaga starts at 11 am in Austin.",
  dallas: "Dallas is on Central time, seven hours behind Málaga. Practise the recordings before the Texas heat of the day, or join a live class when the timing works.",
  houston: "Houston is seven hours behind Málaga. On humid summer days, practising in your own space at home is one of the comforts of online yoga.",
  chicago: "Chicago is seven hours behind Málaga: a 7 pm class in Málaga starts at noon in Chicago. Through the long Midwest winter the Video Library keeps the practice going indoors.",
  minneapolis: "Minneapolis is on Central time, seven hours behind Málaga. Minnesota winters are among the coldest in the country, which makes a home practice the obvious choice from November to March.",
  nashville: "Nashville is seven hours behind Málaga. Start with the 45-minute Core 26 2.0 and move on to Core 40 2.0 when the 26 postures feel familiar.",
  atlanta: "Atlanta is six hours behind Málaga, on Eastern time: a 6 pm class in Málaga starts at noon in Atlanta.",
  miami: "Miami is six hours behind Málaga. Many people in Miami speak Spanish at home; the website and app switch to Spanish in one tap, while the classes are taught in English.",
  orlando: "Orlando is on Eastern time, six hours behind Málaga. The on-demand videos fit around the early, hot Florida summer mornings.",
  "washington-dc": "Washington, D.C. is six hours behind Málaga. The 45-minute Core 26 2.0 fits a lunch break or an early start before the working day.",
  philadelphia: "Philadelphia is six hours behind Málaga. With the recordings you can keep the same practice time every day, whatever the live schedule.",
  boston: "Boston is six hours behind Málaga. New England winters are long; a steady home practice with Tony is a good way through them, and a retreat in Andalusia is the warm reward.",
  honolulu: "Honolulu is the farthest city on this list from Málaga — 11 hours behind in winter and 12 in summer, because Hawaii does not change its clocks. The recordings are the easiest way to follow Tony from here.",
};

// One page per country, at /locations/<slug>. Order = order on the Locations page and footer.
export const COUNTRY_GUIDES = [
  {
    slug: "united-states", code: "US", name: "United States", short: "USA",
    title: "Online Yoga Classes in the USA — Live with Tony Sanchez | TonYoga™",
    description: "Practise with Tony Sanchez from anywhere in the United States: live Zoom classes converted to your time zone, the original Yoga Challenge videos filmed in San Francisco, and private sessions.",
    h1: "Online yoga classes in the United States with Tony Sanchez",
    intro: [
      "Tony Sanchez taught for many years in California and Mexico before moving to Málaga, Spain, and the original Yoga Challenge videos were filmed in San Francisco. TonYoga brings that practice back to the United States online: live classes on Zoom, the on-demand Video Library and one-to-one sessions with Tony.",
      "Spain is six hours ahead of the East Coast and nine hours ahead of the West Coast, so each city page below converts the live schedule to local time. When a live class falls at the wrong hour, the recording is in your library within a day.",
    ],
    facts: ["6 hours (Eastern) to 9 hours (Pacific) behind Málaga; Hawaii 11–12 hours", "Classes taught in English", "Prices shown in euros"],
    faq: [
      { q: "Can I take Tony Sanchez's yoga classes from the United States?", a: "Yes. The classes stream on Zoom from Málaga, Spain, and you can join from any state on a laptop, tablet or phone, or practise the recordings in the TonYoga app for iPhone and Android." },
      { q: "Who is Tony Sanchez?", a: "Tony Sanchez is a hatha yoga teacher of the Ghosh lineage who has practised for over five decades. He studied with Bikram Choudhury in the 1970s, trained at Ghosh's College of Physical Education in Kolkata in 1983, and taught for thousands of hours in California, Mexico and Spain. He now lives in Málaga." },
      { q: "Which of Tony's videos were filmed in the United States?", a: "The original Yoga Challenge series — Yoga Challenge 1, 2 and 3 — was filmed in San Francisco. The Core series is the same practice filmed again in 2026, as Tony teaches it today." },
    ],
  },
  {
    slug: "united-kingdom", code: "GB", name: "United Kingdom", short: "UK",
    title: "Online Yoga Classes in the UK — Live on Zoom with Tony Sanchez | TonYoga™",
    description: "Join Tony Sanchez's live online yoga classes from London, Manchester, Edinburgh and across the UK — one hour behind Málaga all year, taught in English, with an on-demand Video Library.",
    h1: "Online yoga classes in the UK with Tony Sanchez",
    intro: [
      "The UK is one hour behind Málaga all year round — both countries change their clocks on the same weekends — so Tony's live classes fit an ordinary working day in Britain. Classes are taught in English, streamed on Zoom, and every class is added to your library within a day.",
      "Students across England, Scotland and Wales follow the same programs: Core 26 2.0 for beginners, Core 40 2.0 to go deeper, and the original Yoga Challenge videos. Málaga, where Tony leads small-group retreats, is already a favourite holiday destination for British travellers.",
    ],
    facts: ["1 hour behind Málaga all year", "Classes taught in English", "Prices shown in euros"],
    faq: [
      { q: "What time are Tony's live classes in the UK?", a: "One hour earlier than in Málaga, all year round: a class at 7 pm in Málaga starts at 6 pm in London, Manchester or Edinburgh. Each city page lists the coming classes in UK time." },
      { q: "Do I need yoga experience to start?", a: "No. Begin with Core 26 2.0, a 26-posture sequence of about 45 minutes made for beginners, and join a live class when you are ready — Tony gives you the modifications you need." },
      { q: "Can I practise with Tony in person?", a: "Yes, at a retreat in Málaga, Spain, for up to sixteen students. Private one-to-one sessions are also available on Zoom." },
    ],
  },
  {
    slug: "spain", code: "ES", name: "Spain", short: "Spain",
    title: "Online Yoga Classes in Spain — Tony Sanchez, Málaga | TonYoga™",
    description: "Tony Sanchez teaches from Málaga: join live yoga classes on Zoom on Spanish time from Madrid, Barcelona, Valencia, Seville and all of Spain, practise on demand and come to a retreat in Andalusia.",
    h1: "Online yoga classes in Spain with Tony Sanchez",
    intro: [
      "Málaga is Tony Sanchez's home and the base of TonYoga. Students in Spain have the easiest access of all: the live classes run on Spanish time, there is nothing to convert (the Canary Islands are one hour behind), and the retreats in Andalusia are a train ride or a short flight away.",
      "The website and the TonYoga app are fully available in Spanish. The classes are taught in English and every posture is demonstrated, so you can follow along from the first day.",
    ],
    facts: ["Same time as Málaga (Canary Islands: 1 hour behind)", "Website and app in Spanish", "Retreats in Málaga, Andalusia"],
    faq: [
      { q: "Are the classes taught in Spanish?", a: "The classes are taught in English. The website, the app and the descriptions of every program are available in Spanish." },
      { q: "Where are Tony's retreats in Spain?", a: "In Málaga, Andalusia. The house holds sixteen students so Tony can watch every student every day. A €500 deposit reserves a place and is fully refundable up to sixty days before the retreat." },
      { q: "I live in Spain — do I need to convert the class times?", a: "No. The live schedule is on Spanish time. Only the Canary Islands are one hour behind the mainland." },
    ],
  },
  {
    slug: "italy", code: "IT", name: "Italy", short: "Italy",
    title: "Online Yoga Classes in Italy — Live with Tony Sanchez | TonYoga™",
    description: "Live online yoga with Tony Sanchez from Rome, Milan, Florence, Naples and all of Italy — the same time as Spain, website and app in Italian, and an on-demand Video Library.",
    h1: "Online yoga classes in Italy with Tony Sanchez",
    intro: [
      "In December 2026 Tony Sanchez was in Marina di Camerota, on the coast of Campania, for the 17th IYSF World Championship of Yogasana Sports, invited by the International Yoga Sports Federation. The online classes keep that connection with Italy going all year: live on Zoom, on the same clock as Spain, and on demand in the Video Library.",
      "The TonYoga website and app are available in Italian. Classes are taught in English with every posture demonstrated, and the 45-minute Core 26 2.0 is the place to start.",
    ],
    facts: ["Same time as Málaga", "Website and app in Italian", "Tony at the 2026 IYSF World Championship in Italy"],
    faq: [
      { q: "Can I follow Tony Sanchez's classes from Italy?", a: "Yes. Italy and Spain share the same time zone, so the live classes on Zoom start at the same hour in Rome or Milan as in Málaga, and every class is added to your library within a day." },
      { q: "Are the classes in Italian?", a: "The classes are taught in English. The website, the app and the program descriptions are available in Italian." },
      { q: "Why was Tony in Italy in December 2026?", a: "Tony attended the 17th IYSF World Championship of Yogasana Sports (4–6 December 2026, Marina di Camerota) as a guest of the International Yoga Sports Federation. Photos and news are on tonyoga.com/italy." },
    ],
  },
  {
    slug: "france", code: "FR", name: "France", short: "France",
    title: "Online Yoga Classes in France — Live with Tony Sanchez | TonYoga™",
    description: "Join Tony Sanchez's live yoga classes from Paris, Lyon, Marseille, Nice, Bordeaux and Toulouse — the same time as Spain, website and app in French, and on-demand videos.",
    h1: "Online yoga classes in France with Tony Sanchez",
    intro: [
      "France is Spain's neighbour and shares its clock, so Tony's live classes from Málaga start at the same hour in Paris, Lyon or Marseille. From the south of France, a retreat in Andalusia is a short trip.",
      "The website and the TonYoga app are available in French. The classes are taught in English and every posture is demonstrated; the Video Library lets you repeat a class until each posture is familiar.",
    ],
    facts: ["Same time as Málaga", "Website and app in French", "Classes taught in English"],
    faq: [
      { q: "Are the classes in French?", a: "The classes are taught in English. The website, the app and the program descriptions are available in French." },
      { q: "How do I start from France?", a: "Create a free account — your first live class is free — and begin with Core 26 2.0 in the Video Library. Live classes run on the same time as in France." },
      { q: "Is there a retreat near France?", a: "The retreats are in Málaga, in the south of Spain, for up to sixteen students." },
    ],
  },
  {
    slug: "portugal", code: "PT", name: "Portugal", short: "Portugal",
    title: "Online Yoga Classes in Portugal — Live with Tony Sanchez | TonYoga™",
    description: "Practise with Tony Sanchez from Lisbon, Porto and the Algarve: live Zoom classes one hour behind Spain, website and app in Portuguese, and retreats in nearby Málaga.",
    h1: "Online yoga classes in Portugal with Tony Sanchez",
    intro: [
      "Portugal is one hour behind Málaga all year, the same difference as the UK and Ireland. From the Algarve, Andalusia is next door, so the retreats in Málaga are within easy reach.",
      "The website and app are available in Portuguese and the classes are taught in English. Each city page converts the live schedule to Portuguese time.",
    ],
    facts: ["1 hour behind Málaga all year", "Website and app in Portuguese", "Retreats in nearby Andalusia"],
    faq: [
      { q: "What time are the live classes in Portugal?", a: "One hour earlier than in Málaga, all year: a class at 7 pm in Málaga starts at 6 pm in Lisbon." },
      { q: "Are the classes in Portuguese?", a: "The classes are taught in English. The website, the app and the program descriptions are available in Portuguese." },
      { q: "How far is the retreat from Portugal?", a: "The retreats are in Málaga, in Andalusia — the Spanish region next to the Algarve." },
    ],
  },
  {
    slug: "ireland", code: "IE", name: "Ireland", short: "Ireland",
    title: "Online Yoga Classes in Ireland — Live with Tony Sanchez | TonYoga™",
    description: "Live online yoga with Tony Sanchez from Dublin, Cork, Galway and all of Ireland: one hour behind Málaga, taught in English, with on-demand videos and retreats in Spain.",
    h1: "Online yoga classes in Ireland with Tony Sanchez",
    intro: [
      "Ireland keeps the same time as the UK and Portugal — one hour behind Málaga all year — and the classes are taught in English, so nothing gets lost in translation.",
      "Start with the 45-minute Core 26 2.0 on demand, join a live class when the timing suits, and plan a retreat in Andalusia for a week of sun and practice.",
    ],
    facts: ["1 hour behind Málaga all year", "Classes taught in English", "Prices shown in euros"],
    faq: [
      { q: "What time are the live classes in Ireland?", a: "One hour earlier than in Málaga, all year round: a class at 7 pm in Málaga starts at 6 pm in Dublin." },
      { q: "Is TonYoga suitable for beginners?", a: "Yes. Core 26 2.0 is made for beginners, and in live classes Tony gives you the modifications you need." },
      { q: "Can I meet Tony in person?", a: "Yes, at one of his small-group retreats in Málaga, Spain, for up to sixteen students." },
    ],
  },
  {
    slug: "germany", code: "DE", name: "Germany", short: "Germany",
    title: "Online Yoga Classes in Germany — Live with Tony Sanchez | TonYoga™",
    description: "Live online yoga with Tony Sanchez from Berlin, Munich, Hamburg and all of Germany — the same time as Spain, website and app in German, and an on-demand Video Library.",
    h1: "Online yoga classes in Germany with Tony Sanchez",
    intro: [
      "Germany shares Málaga's clock, so the live classes start at the same hour in Berlin as in Spain. The website and the TonYoga app are available in German; the classes are taught in English and every posture is demonstrated.",
      "Begin with Core 26 2.0 — 26 postures in about 45 minutes — then move on to Core 40 2.0 and the original Yoga Challenge videos. A retreat in Málaga takes the practice into the Andalusian sun.",
    ],
    facts: ["Same time as Málaga", "Website and app in German", "Classes taught in English"],
    faq: [
      { q: "Are the classes in German?", a: "The classes are taught in English. The website, the app and the program descriptions are available in German." },
      { q: "What do I need to practise at home?", a: "A yoga mat, a quiet space and a device for Zoom or the TonYoga app (iPhone and Android). Blocks help but are optional." },
      { q: "Where are the retreats?", a: "In Málaga, Spain, for up to sixteen students." },
    ],
  },
];
