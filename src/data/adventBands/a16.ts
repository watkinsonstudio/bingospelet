import type { BandDoorTexts, BandIntros } from '../../domain/ageBands';

// Julkalenderns nivåtexter för 16 år och äldre. [Lätt, Medel, Svår] per dag.
export const BAND_A16: BandDoorTexts = {
  1: ['15 jongleringar i rad', '50 jongleringar i rad', '100 jongleringar i rad'],
  2: ['100 tå-touchar', '150 tå-touchar på under 1 minut', '300 tå-touchar på under 2 minuter'],
  3: ['Planka i 60 sekunder', 'Planka i 90 sekunder', 'Planka 120 sekunder + sidoplanka 45 sekunder per sida'],
  4: [
    'Visa en övning för någon hemma och gör den ihop',
    'Lär någon en fint eller ett tillslag på 10 minuter',
    'Håll ett eget 20-minuterspass för barn, syskon eller kompisar',
  ],
  5: [
    '50 pass med svaga foten',
    '100 pass med svaga foten på under 3 minuter',
    '30 direktpass i rad med svaga foten utan att tappa bollen',
  ],
  6: [
    'Slalom genom 8 granar, fram och tillbaka',
    '8 granar på under 10 sekunder, 1 meter mellan granarna',
    '8 granar fram och tillbaka på under 20 sekunder, bara svaga foten',
  ],
  7: [
    '1 minut sulning fram och tillbaka, båda fötterna',
    '2 minuter sulning, byt fot vid varje touch',
    '3 × 1 minut sulning i full fart, byt fot varje touch, 20 s vila',
  ],
  8: ['100 hopp', '300 hopp', '500 hopp (eller 5 minuter non-stop)'],
  9: [
    'Lär dig en ny fint med båda fötterna',
    'Gör finten 10 gånger per fot i fart',
    'Två fintar i rad förbi en stol, 5 gånger per fot i full fart',
  ],
  10: ['Kasta så långt du kan med rätt teknik. Markera var bollen landar', 'Kasta lika långt två gånger till', 'Slå ditt längsta kast, med rätt teknik'],
  11: [
    '5 av 10 i kartongen från 7 meter',
    '7 av 10 i kartongen från 9 meter',
    '6 av 10 i kartongen från 9 meter med svaga foten',
  ],
  12: [
    'Ät frukost och drick 6 glas vatten om dagen, 3 dagar i rad',
    'Sov minst 7 timmar 3 nätter i rad',
    'Laga en hel middag själv till hushållet och sov 8 timmar den natten',
  ],
  13: ['Jogga 3 km med reflex', 'Spring 5 km med reflex', 'Spring 8 km med reflex'],
  14: [
    'Se ett klipp med en spelare på din position och härma en rörelse',
    'Filma dig själv göra en övning och jämför med ett proffs',
    'Se en match, följ en spelare på din position och skriv 3 lärdomar',
  ],
  15: [
    '30 knäböj',
    '3 × 20 knäböj + 3 × 10 utfallssteg per ben',
    '3 × 15 hoppknäböj + 3 × 12 bulgarska utfall per ben (fot på soffan)',
  ],
  16: [
    '10 nickar mot vägg med mjuk boll',
    '20 nickar i rad mot vägg utan att tappa',
    '10 nickjongleringar i rad med mjuk boll',
  ],
  17: [
    'Duka av och diska efter middagen utan att bli tillfrågad',
    'Ta hand om en hel syssla hemma, till exempel tvätt eller städning',
    'Gör något snällt för en granne eller någon äldre, till exempel skotta',
  ],
  18: [
    'Fot, lår, fot 5 gånger',
    'Fot, lår, huvud i en serie, 15 träffar',
    'Fot, lår, axel, huvud i en serie, 25 träffar utan att tappa',
  ],
  19: [
    'Skicka en peppig julhälsning till en lagkompis',
    'Träffa en lagkompis och träna ihop i 30 minuter',
    'Ordna en fotbollsmatch ute eller löprunda med minst 4 från laget',
  ],
  20: [
    '6 sprintstarter på 20 meter',
    '10 × 20 meter sprint med 30 sekunders vila',
    '12 × 30 meter sprint med 30 sekunders vila',
  ],
  21: [
    '20 minuter ute i dagsljus, till exempel en rask lunchpromenad',
    '45 minuter fysisk aktivitet ute i dagsljus, gärna med boll',
    '60 minuter träning ute i dagsljus, och ta en bild av solnedgången',
  ],
  22: [
    'Spela eller träna med boll ute i 15 minuter',
    'Spela 30 minuter med lagkompisar, familj eller barnen',
    'Spela 45 minuter med minst 4 spelare och en egen julig regel',
  ],
  23: [
    'Hitta på en egen julövning med boll',
    'Gör din övning i 15 minuter, med tid eller poäng',
    'Skriv ner övningen med syfte och regler så att laget kan köra den',
  ],
  24: [
    '15 jongleringar + 50 tå-touchar + 60 sekunder planka',
    '50 jongleringar + en fint per fot i fart + 90 sekunder planka',
    '100 jongleringar + två fintar i rad + 120 s planka + 45 s sidoplanka/sida',
  ],
};

// Luckornas ingresser för 16 år och äldre.
export const BAND_A16_INTROS: BandIntros = {
  1: 'Tomten har jonglerat i verkstaden sedan januari och har inget socialt liv. Det har du förhoppningsvis, men se om du hinner ikapp honom ändå.',
  2: 'Skorna av, strumporna på. Tå-touch på bollen och växla fot varje gång. Ja, strumpan med hål i hälen duger också.',
  3: 'En snöängel, fast på armbågarna och utan snö. Rak rygg, spänd mage och ingen rumpa i taket. Ligg still och tänk på julmaten.',
  4: 'Den bästa julklappen är den man ger, och den här kostar ingenting. Lär ditt barn, din partner eller en kompis något du kan med en boll.',
  5: 'Svaga foten har fått kol i strumpan i flera år. Ge den lite kärlek. Passa mot en vägg (fråga först, gärna hyresvärden också) eller en vält soffa.',
  6: 'Ställ upp en skog av granar: flaskor, skor eller koner. Dribbla dig igenom utan att fälla någon. Riktiga granar avråds, de barrar.',
  7: 'Nissarna rör sig tyst och snabbt, till skillnad från de flesta mittbackar. Sula bollen fram och tillbaka, eller växla fötter ovanpå den.',
  8: 'Renarna drar släden jorden runt på en natt, så benen måste hålla. Dina behöver bara klara ett hopprep, eller hopp på stället.',
  9: 'Bryt av som en pepparkaka, fast i höften och inte i ljumsken. Lär dig en fint, till exempel en överstegsfinta eller en Cruyff-vändning.',
  10: 'Inkast i vantar och vinterjacka är svårare än det låter, och domaren i division 8 ser allt. Båda fötterna i marken, bollen bakom huvudet.',
  11: 'Ställ upp en kartong som mål. Varje träff är ett paket under granen, varje miss ett samtal med den som äger vasen.',
  12: 'Inga mål görs på tom mage, och inga på fyra timmars sömn heller. Den här luckan handlar om bränsle och sömn, även om barnen eller jobbet har andra planer.',
  13: 'Luciadagen! Sätt på reflexen och ge dig ut i vintermörkret. Bilisterna ser dig inte annars, hur snabb du än tror att du är.',
  14: 'Dags för film i soffan, fast med fotboll. Plocka en idé från proffsen. Att somna i andra halvlek räknas tyvärr inte som analys.',
  15: 'En snögubbe står stadigt fast han saknar ben. Du har två, så inga ursäkter. Efter de här benövningarna står du minst lika stadigt.',
  16: 'Bollen är klockan och huvudet är kläppen. Använd mjuk boll eller ballong inomhus. Taklampan har inte skrivit på för det här.',
  17: 'En bra lagkompis hjälper till, även hemma och på jobbet. Gör något för någon annan utan att bli tillfrågad. Att sedan påminna alla om det ingår inte.',
  18: 'Variation är kryddan i julmaten, och i jongleringen. Fot, lår, huvud i valfri ordning. Sillen får du variera på egen hand.',
  19: 'Laget är ett lag även på jullovet, och gruppchatten klarar mer än matchtider och återbud. Peppa någon!',
  20: 'Rudolf leder släden och är snabbast av alla. Korta, explosiva ruscher. Värm upp ordentligt och välj underlag utan is, baksida lår firar inte jul.',
  21: 'Vintersolståndet: minst dagsljus på hela året, och troligen sitter du inne när det finns. Smit ut medan det är ljust, lunchen räknas.',
  22: 'Fotboll i snö är ren glädje, åtminstone tills någon glider. Klä dig varmt och kör. Gräset sover ändå till april.',
  23: 'Lillejulafton. Nu är det din tur att vara tränare. Hitta på en egen övning med jultema, gärna en som tränaren faktiskt vill stjäla.',
  24: 'God jul! Sista luckan är en kombination av allt du övat på i december. Gör den före skinkan, inte efter. Ge dig själv en julklapp.',
};
