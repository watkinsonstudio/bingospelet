import type { AdventCalendar, AdventDoor, AdventPlace } from './types';

// ---------------------------------------------------------------------------
// Adventskalendern: samma idé som sommarbingon (utmaningar i tre nivåer, poäng,
// lagets gemensamma framsteg) men en lucka om dagen 1–24 december.
// Utmaningarna är anpassade för vintern: de flesta går att göra inomhus med en
// mjuk boll, några ute i snön och några handlar om att vara en bra lagkompis.
//
// Skrivregler för luckorna:
// - "i rad" betyder utan att bollen nuddar marken; tappar man börjar man om.
// - Delar som ska göras efter varandra skrivs ut med "sedan".
// - Ord som inte är självklara (sula, tå-touch, sidoplanka …) förklaras i howTo.
// ---------------------------------------------------------------------------

export const ADVENT_CALENDAR_ID = 'advent-2026';

/** Året vars december kalendern gäller. Används även för åldersindelningen. */
export const ADVENT_YEAR = 2026;

export const adventCalendar = (clubId: string): AdventCalendar => ({
  id: ADVENT_CALENDAR_ID,
  clubId,
  year: ADVENT_YEAR,
  title: 'Julkalendern',
});

interface DoorDef {
  day: number;
  emoji: string;
  title: string;
  place: AdventPlace;
  /** Nyckel i övningsillustrationerna (src/components/exerciseArt.tsx). */
  art: string | null;
  intro: string;
  howTo: string[];
  tip?: string;
  levels: [easy: string, medium: string, hard: string];
}

const DOORS: DoorDef[] = [
  {
    day: 1,
    emoji: '🎅',
    title: 'Tomtens jonglering',
    place: 'inne',
    art: 'Jonglering',
    intro: 'Tomten har övat jonglering hela året i verkstaden. Hinner du ikapp honom?',
    howTo: [
      'Håll bollen i luften med fötterna. Lår och huvud får också vara med.',
      'Räkna varje träff. Nuddar bollen golvet börjar du om från noll.',
      'Du får försöka hur många gånger du vill. Ditt bästa försök räknas.',
    ],
    tip: 'Inomhus: använd en mjuk boll eller en ballong och flytta undan det som kan gå sönder.',
    levels: ['10 träffar i rad', '25 träffar i rad', '50 träffar i rad'],
  },
  {
    day: 2,
    emoji: '🧦',
    title: 'Strumptouchen',
    place: 'inne',
    art: 'Barfota',
    intro: 'Ta av skorna och kör i strumplästen. Snabba fötter, still boll.',
    howTo: [
      'Ställ bollen framför dig. Nudda toppen av bollen lätt med fotsulan.',
      'Växla fot varje gång: höger, vänster, höger … Det är fötterna som hoppar, bollen ligger still.',
      'En tå-touch är en nudd med en fot. Höger plus vänster blir alltså 2.',
    ],
    tip: 'Be någon ta tiden, eller ställ en timer på en mobil.',
    levels: ['50 tå-touchar', 'Gör tå-touchar i 1 minut och räkna hur många du hinner', 'Gör en minut till och slå ditt resultat'],
  },
  {
    day: 3,
    emoji: '❄️',
    title: 'Snöängelsplankan',
    place: 'inne',
    art: 'Planka',
    intro: 'Ligg still som en snöängel, fast på armbågarna.',
    howTo: [
      'Planka: ligg på mage och lyft kroppen så att du vilar på underarmarna och tårna.',
      'Kroppen ska vara rak som en bräda från huvud till hälar. Inte rumpan upp och inte svank.',
      'Sidoplanka: ligg på sidan, vila på en underarm och fotens utsida och lyft höften från golvet.',
    ],
    levels: [
      'Planka i 30 sekunder',
      'Planka i 60 sekunder',
      'Planka i 90 sekunder, sedan sidoplanka 30 sekunder på varje sida (kort vila emellan är okej)',
    ],
  },
  {
    day: 4,
    emoji: '🎁',
    title: 'Ge bort en övning',
    place: 'hemma',
    art: 'Lär ut',
    intro: 'Den bästa julklappen är den man ger. Lär någon hemma något du kan.',
    howTo: [
      'Välj något du kan, till exempel jonglering, en fint eller en passningsövning.',
      'Visa först, förklara sedan och låt den andra prova. Peppa!',
      'Luckan är klar när den andra har provat själv.',
    ],
    levels: [
      'Visa och förklara en övning för någon hemma',
      'Lär någon att jonglera 3 träffar i rad',
      'Håll ett eget träningspass på 10 minuter för syskon eller kompisar',
    ],
  },
  {
    day: 5,
    emoji: '⭐',
    title: 'Svagfotsstjärnan',
    place: 'överallt',
    art: 'Svagfot pass',
    intro: 'Den svaga foten vill också ha julklappar.',
    howTo: [
      'Svaga foten är den du inte brukar skjuta med.',
      'Passa mot en vägg (fråga en vuxen först), en vält soffa eller en trappa ute, och ta emot returen.',
      'Bara svaga foten, både när du passar och när du tar emot. Ett pass räknas när du fått kontroll på returen.',
    ],
    levels: ['20 pass med svaga foten', '40 pass med svaga foten', 'Räkna dina pass på 1 minut. Slå det sedan i ett nytt försök'],
  },
  {
    day: 6,
    emoji: '🎄',
    title: 'Granslalom',
    place: 'överallt',
    art: 'Dribbling',
    intro: 'Ställ upp en skog av granar och dribbla dig igenom utan att fälla någon.',
    howTo: [
      'Granar kan vara flaskor, skor eller koner. Ställ dem på en rad med ungefär ett stort kliv emellan.',
      'Dribbla in och ut mellan granarna till slutet, och samma väg tillbaka. Håll bollen nära foten.',
      'Fäller du en gran ställer du upp den och fortsätter.',
    ],
    levels: [
      '5 granar, fram och tillbaka',
      '8 granar fram och tillbaka, använd båda fötterna',
      'Ta tid på 8 granar fram och tillbaka. Slå sedan din tid',
    ],
  },
  {
    day: 7,
    emoji: '🦶',
    title: 'Nissens snabba fötter',
    place: 'inne',
    art: 'Svaga foten',
    intro: 'Nissarna springer tyst och snabbt. Nu är det din tur.',
    howTo: [
      'Sula betyder att du drar bollen fram och tillbaka med fotsulan ovanpå bollen.',
      'Håll bollen nära, ha lite böjda knän och stå på framfoten med stödjebenet.',
      'På svår nivå byter du fot vid varje drag: höger sula, vänster sula, höger …',
    ],
    levels: [
      'Sula fram och tillbaka i 30 sekunder',
      'Sula i 1 minut utan att tappa kontrollen över bollen',
      'Sula i 1 minut och byt fot vid varje drag',
    ],
  },
  {
    day: 8,
    emoji: '🪢',
    title: 'Renens hopprep',
    place: 'överallt',
    art: 'Hopprep',
    intro: 'Renarna måste ha starka ben för att orka dra släden.',
    howTo: [
      'Hoppa hopprep. Inget hopprep? Hoppa jämfota på stället i samma takt.',
      'Landa mjukt på framfoten med lite böjda knän.',
      'Ett hopp är ett varv med repet. Trasslar det får du fortsätta räkna där du var.',
    ],
    levels: ['50 hopp', '150 hopp', '300 hopp, eller hoppa 3 minuter utan att stanna'],
  },
  {
    day: 9,
    emoji: '🍪',
    title: 'Pepparkaksfinten',
    place: 'inne',
    art: 'VM-finta',
    intro: 'Lura försvararen så att den går sönder som en pepparkaka!',
    howTo: [
      'Överstegsfinta: för foten runt bollens framsida utan att röra den, och dra iväg åt andra hållet med den andra foten.',
      'Cruyff-vändning: låtsas passa, men dra bollen bakom stödjebenet med insidan av foten och vänd.',
      'Börja långsamt. Öka farten när rörelsen sitter.',
    ],
    levels: [
      'Lär dig en ny fint och visa den för någon',
      'Gör finten 5 gånger med varje fot, i fart',
      'Gör två olika fintar direkt efter varandra förbi en "försvarare" (en stol), 5 gånger',
    ],
  },
  {
    day: 10,
    emoji: '🧤',
    title: 'Vinterinkastet',
    place: 'ute',
    art: 'Inkast',
    intro: 'Inkast med vantar och vinterjacka är svårare än det låter.',
    howTo: [
      'Håll bollen med båda händerna och för den bakom huvudet.',
      'Kasta över huvudet med båda händerna samtidigt.',
      'Båda fötterna ska vara i marken när du släpper bollen. Annars räknas det inte.',
    ],
    tip: 'Lägg en vante eller en sko där bollen landar. Den är ditt mål resten av luckan.',
    levels: ['Kasta så långt du kan med rätt teknik. Markera var bollen landar', 'Kasta lika långt två gånger till', 'Slå ditt längsta kast, med rätt teknik'],
  },
  {
    day: 11,
    emoji: '🎯',
    title: 'Klappjakten',
    place: 'överallt',
    art: 'Skott',
    intro: 'Varje träff är ett paket under granen.',
    howTo: [
      'Mål: en kartong, en hink eller två skor med en meter emellan.',
      'Stå på samma ställe varje gång, så att du kan jämföra dina försök.',
      'Ta 10 skott och räkna hur många som går in.',
    ],
    levels: ['Ta 10 skott från 5 meter och räkna träffarna', 'Ta 10 skott till. Träffa minst lika många igen', 'Slå ditt bästa antal träffar'],
  },
  {
    day: 12,
    emoji: '🥣',
    title: 'Tomtegröten',
    place: 'hemma',
    art: 'Återhämtning',
    intro: 'Inga mål görs på tom mage. Den här luckan handlar om bränsle.',
    howTo: [
      'Bra mat, vatten och sömn gör att kroppen orkar och blir starkare av träningen.',
      'Luckan pågår några dagar. Markera den som klar när du är klar, även om det blir efter den 12:e.',
    ],
    levels: [
      'Ät frukost tre dagar i rad',
      'Drick sex glas vatten och ät en frukt varje dag i tre dagar',
      'Hjälp till att laga en hel middag',
    ],
  },
  {
    day: 13,
    emoji: '🕯️',
    title: 'Ljus i mörkret',
    place: 'ute',
    art: 'Löpning',
    intro: 'Luciadagen! Sätt på reflexen och ge dig ut i vintermörkret.',
    howTo: [
      'Reflexväst eller reflexer på armar och ben gör att bilister ser dig mycket tidigare.',
      'Gå eller spring gärna med en vuxen och välj vägar med gatubelysning.',
      'Mät sträckan med en karta eller en app.',
    ],
    levels: ['Gå 20 minuter med reflex', 'Jogga 2 km med reflex', 'Spring 3 km med reflex'],
  },
  {
    day: 14,
    emoji: '🎬',
    title: 'Julfilmen',
    place: 'hemma',
    art: 'Film & analys',
    intro: 'Dags för film i soffan, fast med fotboll.',
    howTo: [
      'Hitta höjdpunkter från en match på tv eller nätet.',
      'Välj en spelare och titta bara på den spelaren. Hur rör den sig när den inte har bollen?',
      'Svår nivå: titta på en hel halvlek och skriv ner det du lär dig.',
    ],
    levels: [
      'Se ett matchklipp och härma en rörelse du såg',
      'Filma dig själv när du gör en övning och jämför med proffsen',
      'Se en hel halvlek och skriv ner 3 saker du lärde dig',
    ],
  },
  {
    day: 15,
    emoji: '⛄',
    title: 'Snögubbens ben',
    place: 'inne',
    art: 'Explosivitet',
    intro: 'En snögubbe står stadigt. Det ska du också göra.',
    howTo: [
      'Knäböj: fötterna axelbrett, sätt dig bakåt som på en stol tills låren är vågräta, och res dig.',
      'Knäna pekar åt samma håll som tårna och hälarna är kvar i golvet.',
      'Utfallssteg: kliv långt fram, sänk bakre knät mot golvet och tryck dig tillbaka.',
      '3 × 15 betyder tre omgångar med 15 knäböj. Vila 30–60 sekunder mellan omgångarna.',
    ],
    levels: ['15 knäböj', '3 × 15 knäböj', '3 × 20 knäböj, sedan 10 utfallssteg per ben'],
  },
  {
    day: 16,
    emoji: '🔔',
    title: 'Klockan som nickar',
    place: 'inne',
    art: 'Nick',
    intro: 'Bollen är en klocka och huvudet är kläppen.',
    howTo: [
      'Inomhus: använd en ballong eller en mjuk boll.',
      'Träffa med pannan, precis under hårfästet, inte med toppen av huvudet. Håll ögonen öppna.',
      'Nickjonglering betyder att du håller bollen i luften med bara huvudet.',
    ],
    levels: [
      '5 nickar mot en vägg eller med ballong',
      '10 nickar i rad fram och tillbaka med en vuxen eller kompis',
      '5 nickjongleringar i rad',
    ],
  },
  {
    day: 17,
    emoji: '🤶',
    title: 'Hjälptomten',
    place: 'hemma',
    art: null,
    intro: 'En bra lagkompis hjälper till, både på planen och hemma.',
    howTo: [
      'Gör något för någon annan utan att någon behöver be dig om det.',
      'Osäker på om det räknas? Fråga en vuxen hemma.',
    ],
    levels: [
      'Duka fram och av efter middagen',
      'Hjälp till hemma med något hela dagen',
      'Gör något snällt för en granne eller någon äldre',
    ],
  },
  {
    day: 18,
    emoji: '✨',
    title: 'Glitterjongleringen',
    place: 'inne',
    art: 'Allround-jong',
    intro: 'Variation är kryddan i julmaten. Fot, lår och huvud.',
    howTo: [
      'Fot–lår–fot betyder en träff med foten, en med låret och en med foten igen. Det är en gång.',
      'På svår nivå räknas alla träffar, men fot, lår och huvud ska alla vara med någon gång.',
      'Tappar du börjar du om från noll.',
    ],
    levels: [
      '10 träffar i rad med bara fötterna',
      'Fot–lår–fot 10 gånger i rad',
      '15 träffar i rad där fot, lår och huvud alla är med',
    ],
  },
  {
    day: 19,
    emoji: '💌',
    title: 'Julhälsningen',
    place: 'överallt',
    art: 'Med lagkompis',
    intro: 'Laget är ett lag även på jullovet. Peppa någon!',
    howTo: [
      'En julhälsning kan vara ett sms, ett röstmeddelande eller ett julkort.',
      'Snöfotbollsmatch: minst fyra spelare. Det behöver inte bara vara folk från laget.',
    ],
    levels: [
      'Skicka en peppig julhälsning till en lagkompis',
      'Träffa en lagkompis och passa i 15 minuter',
      'Ordna en snöfotbollsmatch med minst 4 spelare',
    ],
  },
  {
    day: 20,
    emoji: '🦌',
    title: 'Rudolfs sprint',
    place: 'ute',
    art: 'Explosivitet',
    intro: 'Rudolf leder släden och är snabbast av alla.',
    howTo: [
      'Värm upp först: jogga lugnt i 3 minuter.',
      'Sprintstart: stå still och spring så fort du kan i 10 meter (ungefär 13 stora kliv).',
      'Gå lugnt tillbaka mellan varje sprint, det är din vila. 8 × 20 m betyder åtta sprinter på 20 meter.',
    ],
    levels: ['5 sprintstarter på 10 meter', '10 sprintstarter på 10 meter', '8 × 20 meter sprint med gångvila'],
  },
  {
    day: 21,
    emoji: '🌅',
    title: 'Årets kortaste dag',
    place: 'ute',
    art: 'Löpning',
    intro: 'Vintersolståndet. Solen är bara uppe i ungefär sex timmar, så passa på!',
    howTo: [
      'Allt som får pulsen att gå upp räknas: fotboll, pulka, promenad, skidor eller skridskor.',
      'Var ute medan det är ljust, ungefär mellan klockan 9 och 15.',
    ],
    levels: [
      '20 minuter rörelse ute i dagsljus',
      '45 minuter ute i dagsljus, gärna med boll',
      '60 minuter ute, och ta en bild av solnedgången',
    ],
  },
  {
    day: 22,
    emoji: '🏔️',
    title: 'Snöfotbollen',
    place: 'ute',
    art: 'Spela & lek',
    intro: 'Fotboll i snö är ren glädje. Klä dig varmt och kör!',
    howTo: [
      'Mössa, vantar och gärna långkalsonger.',
      'Ingen snö? Spela på gräs eller grus, det räknas också.',
      'Julig regel, till exempel: mål på volley räknas dubbelt, eller en spelare med tomteluva får använda händerna.',
    ],
    levels: [
      'Spela fotboll ute i 15 minuter',
      'Spela 30 minuter med kompisar eller familj',
      'Spela 30 minuter med en egen julig regel som du hittat på',
    ],
  },
  {
    day: 23,
    emoji: '🧠',
    title: 'Uppfinn en julövning',
    place: 'överallt',
    art: 'Egen övning',
    intro: 'Lillejulafton. Nu är det du som är tränare.',
    howTo: [
      'Tänk på något du vill bli bättre på och gör en lek eller övning av det.',
      'Ge övningen ett julnamn och bestäm reglerna: hur man gör och hur man räknar poäng.',
    ],
    levels: [
      'Hitta på en egen julövning',
      'Gör din övning i 10 minuter',
      'Skriv ner övningen så att du kan lära ut den till laget efter jul',
    ],
  },
  {
    day: 24,
    emoji: '🌟',
    title: 'Julaftonsfinalen',
    place: 'överallt',
    art: 'Nya fintor',
    intro: 'God jul! Sista luckan blandar det du övat på i december.',
    howTo: [
      'Tre delar som du gör efter varandra, en i taget. Du får vila mellan delarna, men gör alla tre samma dag.',
      'Jongleringen ska vara i rad. Tappar du börjar du om på jongleringen, inte på hela finalen.',
      'Fintarna gör du förbi en stol eller en sko. Plankan håller du hela tiden utan att släppa.',
    ],
    levels: [
      '10 jongleringar i rad, sedan 20 tå-touchar, sedan 30 sekunder planka',
      '25 jongleringar i rad, sedan en fint med varje fot, sedan 60 sekunder planka',
      '50 jongleringar i rad, sedan två olika fintar direkt efter varandra, sedan 90 sekunder planka',
    ],
  },
];

export function buildAdventDoors(): AdventDoor[] {
  return DOORS.map((d) => ({
    id: `${ADVENT_CALENDAR_ID}-d${d.day}`,
    calendarId: ADVENT_CALENDAR_ID,
    day: d.day,
    emoji: d.emoji,
    title: d.title,
    place: d.place,
    intro: d.intro,
    howTo: d.howTo,
    tip: d.tip ?? null,
    art: d.art,
    levelEasyText: d.levels[0],
    levelMediumText: d.levels[1],
    levelHardText: d.levels[2],
  }));
}
