import type { BandDoorTexts, BandIntros } from '../../domain/ageBands';

// Julkalenderns nivåtexter för 10–11 år. [Lätt, Medel, Svår] per dag.
export const BAND_A10_11: BandDoorTexts = {
  1: ['3 jongleringar i rad', '12 jongleringar i rad', '20 jongleringar i rad'],
  2: ['40 tå-touchar', 'Gör tå-touchar i 1 minut och räkna hur många du hinner', 'Gör en minut till och slå ditt resultat'],
  3: ['Planka i 20 sekunder', 'Planka i 40 sekunder', 'Planka i 60 sekunder'],
  4: [
    'Visa en övning för någon i familjen',
    'Lär någon en övning tills hen klarar den själv',
    'Håll ett eget 10-minuterspass för syskon eller kompisar',
  ],
  5: ['15 pass med svaga foten', '30 pass med svaga foten', 'Räkna dina pass på 1 minut. Slå det sedan i ett nytt försök'],
  6: ['Slalom genom 5 granar', 'Slalom genom 6 granar, båda fötter', 'Ta tid på 8 granar fram och tillbaka. Slå sedan din tid'],
  7: [
    'Sula fram och tillbaka i 30 sekunder',
    '45 sekunder utan att tappa bollen',
    '45 sekunder och byt fot vid varje touch',
  ],
  8: ['30 hopp', '100 hopp', '200 hopp (eller 2 minuter non-stop)'],
  9: [
    'Lär dig en ny fint',
    'Gör finten 5 gånger per fot',
    'Gör finten i fart förbi en "försvarare" (en stol), 3 gånger per fot',
  ],
  10: ['Kasta så långt du kan med rätt teknik. Markera var bollen landar', 'Kasta lika långt två gånger till', 'Slå ditt längsta kast, med rätt teknik'],
  11: ['Ta 10 skott från 4 meter och räkna träffarna', 'Ta 10 skott till. Träffa minst lika många igen', 'Slå ditt bästa antal träffar'],
  12: [
    'Ät frukost 3 dagar i rad',
    'Drick 5 glas vatten och ät en frukt varje dag i 3 dagar',
    'Hjälp till att laga middag och duka fram till alla',
  ],
  13: ['Gå en 20 minuters promenad med reflex', 'Jogga 1,5 km med reflex', 'Spring 2 km med reflex'],
  14: [
    'Se ett matchklipp och härma en rörelse',
    'Härma en rörelse från ett klipp och visa den för någon',
    'Filma dig själv göra en övning och jämför med klippet',
  ],
  15: ['10 knäböj', '3 × 10 knäböj', '3 × 15 knäböj + 5 utfallssteg per ben'],
  16: [
    '5 nickar med ballong',
    '10 nickar i rad med ballong utan att den landar',
    '3 nickjongleringar i rad med mjuk boll',
  ],
  17: [
    'Duka fram och av efter middagen',
    'Hjälp till med disken eller tvätten utan att bli tillfrågad',
    'Gör något snällt för en granne eller någon äldre',
  ],
  18: [
    '3 jongleringar med fötterna',
    'Växla fot och lår, 8 träffar i rad',
    'Fot, lår och huvud med mjuk boll, 8 träffar i rad',
  ],
  19: [
    'Skicka en peppig julhälsning till en lagkompis',
    'Träffa en lagkompis och passa i 15 minuter',
    'Ordna en fotbollsmatch ute med minst 4 spelare',
  ],
  20: ['5 sprintstarter på 10 meter', '8 sprintstarter på 10 meter', '6 × 20 meter sprint med kort vila'],
  21: [
    '20 minuter fysisk aktivitet ute i dagsljus',
    '40 minuter ute i dagsljus, gärna med boll',
    '60 minuter ute, och ta en bild av solnedgången',
  ],
  22: [
    'Spela fotboll ute i 15 minuter',
    'Spela 30 minuter med kompisar eller familj',
    'Spela 30 minuter med en egen julig regel du hittat på',
  ],
  23: [
    'Hitta på en egen julövning',
    'Gör din övning i 10 minuter',
    'Rita eller skriv ner den så att du kan visa laget efter jul',
  ],
  24: [
    '3 jongleringar + 20 tå-touchar + 20 sekunder planka',
    '12 jongleringar + en fint per fot + 40 sekunder planka',
    '20 jongleringar + två fintar i rad + 60 sekunder planka',
  ],
};

// Luckornas ingresser för 10–11 år.
export const BAND_A10_11_INTROS: BandIntros = {
  1: 'Tomten har övat jonglering hela året i verkstaden. Hinner du ikapp honom?',
  2: 'Ta av skorna och kör i strumplästen. Tå-touch på bollen, växla fot varje gång.',
  3: 'Ligg still som en snöängel, fast på armbågarna. Raka i ryggen!',
  4: 'Den bästa julklappen är den man ger. Lär någon hemma något du kan.',
  5: 'Den svaga foten vill också ha julklappar. Passa mot en vägg (fråga först!) eller en vält soffa.',
  6: 'Ställ upp en skog av "granar": flaskor, skor eller koner. Dribbla dig igenom utan att fälla någon.',
  7: 'Nissarna springer tyst och snabbt. Sula bollen fram och tillbaka, eller växla fötter ovanpå den.',
  8: 'Renarna måste vara starka i benen för att dra släden. Hopprep eller hoppa på stället.',
  9: 'Bryt av som en pepparkaka! Lär dig en fint, till exempel en överstegsfinta eller en Cruyff-vändning.',
  10: 'Inkast med vantar och vinterjacka är svårare än det låter. Båda fötterna i marken!',
  11: 'Ställ upp en kartong som mål. Varje träff är ett paket under granen.',
  12: 'Inga mål görs på tom mage. Den här luckan handlar om mat, vatten och sömn, kroppens bränsle.',
  13: 'Luciadagen! Sätt på reflexen och ge dig ut i vintermörkret. Ta gärna med en vuxen eller en kompis.',
  14: 'Dags för film i soffan, fast med fotboll. Plocka en idé från proffsen.',
  15: 'En snögubbe står stadigt. Det ska du också göra efter de här benövningarna.',
  16: 'Bollen är en klocka och huvudet är kläppen. Nicka bara med ballong eller mjuk boll inomhus.',
  17: 'En bra lagkompis hjälper till. Gör något för någon annan utan att bli tillfrågad.',
  18: 'Variation är kryddan i julmaten. Blanda fot, lår och huvud. Ta en mjuk boll när du nickar.',
  19: 'Laget är ett lag även på jullovet. Peppa någon!',
  20: 'Rudolf leder släden och är snabbast av alla. Korta, explosiva ruscher.',
  21: 'Vintersolståndet: minst dagsljus på hela året. Passa på att vara ute medan det är ljust!',
  22: 'Fotboll i snö är ren glädje. Klä dig varmt och kör!',
  23: 'Lillejulafton. Nu är det din tur att vara tränare. Hitta på en egen övning med jultema.',
  24: 'God jul! Sista luckan är en kombination av allt du övat på i december. Ge dig själv en julklapp.',
};
