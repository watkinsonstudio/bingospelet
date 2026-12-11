import type { BandDoorTexts, BandIntros } from '../../domain/ageBands';

// Julkalenderns nivåtexter för 14–15 år. [Lätt, Medel, Svår] per dag.
export const BAND_A14_15: BandDoorTexts = {
  1: ['10 jongleringar i rad', '40 jongleringar i rad', '75 jongleringar i rad'],
  2: ['100 tå-touchar', 'Gör tå-touchar i 1 minut och räkna hur många du hinner', 'Gör en minut till och slå ditt resultat'],
  3: ['Planka i 45 sekunder', 'Planka i 90 sekunder', 'Planka i 120 sekunder'],
  4: [
    'Visa och förklara en övning för någon i familjen',
    'Håll ett 10-minuterspass för syskon eller kompisar',
    'Planera och håll ett 20-minuterspass med 3 övningar för yngre barn',
  ],
  5: ['40 pass med svaga foten', 'Räkna dina pass på 1 minut. Slå det sedan i ett nytt försök', 'Räkna hur många direktpass i rad du klarar. Slå det sedan i ett nytt försök'],
  6: ['Slalom genom 8 granar, båda fötter', 'Ta tid på 8 granar fram och tillbaka. Slå sedan din tid', 'Bara svaga foten: ta tid på ett varv. Slå sedan din tid'],
  7: [
    'Sula fram och tillbaka i 1 minut',
    '1 minut och byt fot vid varje touch',
    '2 minuter, byt fot vid varje touch, utan att tappa bollen',
  ],
  8: ['75 hopp', '200 hopp', '400 hopp'],
  9: [
    'Gör en fint du kan 5 gånger per fot',
    'Lär dig en ny fint och gör den 10 gånger per fot i fart',
    'Kombinera två fintar i fart förbi en stol, 5 gånger per fot',
  ],
  10: ['Kasta så långt du kan med rätt teknik. Markera var bollen landar', 'Kasta lika långt två gånger till', 'Slå ditt längsta kast, med rätt teknik'],
  11: ['Ta 10 skott från 7 meter och räkna träffarna', 'Ta 10 skott till. Träffa minst lika många igen', 'Slå ditt bästa antal träffar'],
  12: [
    'Ät frukost 5 dagar i rad',
    'Drick 6 glas vatten och sov minst 9 timmar, 3 dagar i rad',
    'Laga en hel middag till familjen, i stort sett själv',
  ],
  13: ['Jogga 2 km med reflex', 'Jogga 3 km med reflex', 'Spring 5 km med reflex'],
  14: [
    'Se ett proffsklipp och testa en rörelse du ser',
    'Filma dig själv göra en övning och jämför med ett proffs',
    'Se en match, följ en spelare på din position och skriv 3 lärdomar',
  ],
  15: [
    '3 × 15 knäböj',
    '3 × 20 knäböj + 10 utfallssteg per ben',
    '3 × 20 knäböj, 3 × 12 utfallssteg per ben och 3 × 10 upphopp',
  ],
  16: [
    '10 nickar i rad mot vägg med mjuk boll',
    '5 nickjongleringar i rad med mjuk boll',
    '10 nickjongleringar i rad med mjuk boll',
  ],
  17: [
    'Duka av och ta hand om disken efter middagen',
    'Ta ansvar för en syssla hemma hela dagen utan påminnelse',
    'Hjälp en granne eller någon äldre, till exempel skotta snö',
  ],
  18: [
    '10 jongleringar med fot och lår',
    'Fot, lår, huvud i en serie, 15 träffar',
    'Fot, lår, huvud i en serie, 30 träffar, båda fötterna',
  ],
  19: [
    'Skicka en peppig julhälsning till en lagkompis',
    'Träffa en lagkompis och träna ihop i 30 minuter',
    'Ordna en fotbollsmatch ute med minst 6 spelare',
  ],
  20: [
    '6 sprintstarter på 10 meter',
    '8 × 20 meter sprint med kort vila',
    '10 × 30 meter sprint, gå tillbaka som vila',
  ],
  21: [
    '30 minuter fysisk aktivitet ute i dagsljus',
    '60 minuter ute i dagsljus, minst halva tiden med boll',
    '90 minuter ute i dagsljus, varav 45 minuter med boll',
  ],
  22: [
    'Spela fotboll ute i 20 minuter',
    'Spela 45 minuter med kompisar eller familj',
    'Spela 60 minuter, de sista 15 bara med svaga foten',
  ],
  23: [
    'Hitta på en egen julövning med boll',
    'Kör din övning i 15 minuter och gör den svårare en gång',
    'Skriv ner övningen med regler och nivåer så att du kan leda laget',
  ],
  24: [
    '10 jongleringar + 50 tå-touchar + 45 sekunder planka',
    '40 jongleringar + en fint per fot + 90 sekunder planka',
    '75 jongleringar + två fintar i rad + 120 sekunder planka',
  ],
};

// Luckornas ingresser för 14–15 år.
export const BAND_A14_15_INTROS: BandIntros = {
  1: 'Tomten har tränat jonglering i verkstaden hela året. Rimligt att du kan matcha honom i december.',
  2: 'Skorna av, kör i strumplästen. Tå-touch på bollen, växla fot varje gång. Snabba fötter, lätta tillslag.',
  3: 'Snöängel, fast på armbågarna. Rak linje från huvud till hälar, rumpan varken i taket eller i golvet.',
  4: 'Bästa julklappen är den man ger, och bästa sättet att kunna något är att lära ut det. Coacha någon hemma.',
  5: 'Svaga foten har klarat sig utan julklappar länge nog. Passa mot en vägg (fråga först!) eller en vält soffa.',
  6: 'Bygg en skog av granar med flaskor, skor eller koner. Nära bollföring, huvudet uppe och inga fällda träd.',
  7: 'Nissarna rör sig tyst och snabbt. Sula bollen fram och tillbaka eller växla fötter ovanpå den. Tempo i fötterna.',
  8: 'Renarna drar en släde runt hela jorden på en natt. Det kräver ben. Hopprep eller hopp på stället.',
  9: 'Bryt av som en pepparkaka. Överstegsfinta, Cruyff-vändning eller något eget, så länge försvararen köper den.',
  10: 'Inkast med vantar och vinterjacka är svårare än det låter. Båda fötterna i marken, bollen bakom huvudet.',
  11: 'Ställ upp en kartong som mål. Varje träff är ett paket under granen, varje miss ännu ett par strumpor.',
  12: 'Ingen gör mål på tom mage, och ingen orkar en hel match på fyra timmars sömn. Dagens lucka handlar om bränsle och vila.',
  13: 'Luciadagen. Reflexen på och ut i vintermörkret. Ta gärna med någon, det är både roligare och tryggare.',
  14: 'Film i soffan, fast fotboll. Proffsen visar hur det ska se ut och din uppgift är att sno något från dem.',
  15: 'En snögubbe står stadigt oavsett väder. Starka ben ger samma sak på planen, i närkamper och landningar.',
  16: 'Bollen är klockan och huvudet är kläppen. Inomhus gäller mjuk boll eller ballong. Pannan, inte hjässan.',
  17: 'En bra lagkompis gör saker utan att någon behöver be om det. Samma sak gäller hemma. Hjälp till oombedd.',
  18: 'Variation är kryddan i julmaten och i jongleringen. Fot, lår och huvud i valfri ordning.',
  19: 'Laget är ett lag även på jullovet. Peppa någon, eller ännu bättre, få ihop några till en boll.',
  20: 'Rudolf leder släden för att han är snabbast. Korta, explosiva ruscher. Full fart på varje, annars är det jogging.',
  21: 'Vintersolståndet, årets kortaste dag. Dagsljus är en bristvara nu, så var ute medan det är ljust.',
  22: 'Fotboll i snö är ren glädje, även när passningarna fastnar i en driva. Klä dig varmt och kör.',
  23: 'Lillejulafton. Nu byter du sida och blir tränare. Hitta på en övning med jultema som du själv vill köra.',
  24: 'God jul! Sista luckan är en kombination av allt du nött på i december. Klara den och ge dig själv en julklapp.',
};
