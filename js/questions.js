/* Veneilyvisa – question bank.
 *
 * Each question: { id, cat, q, options, answer, explain, rule, scene, result? }
 *  - options[answer] is the correct one (options are shuffled at display time)
 *  - scene is rendered before answering; after answering the same scene is
 *    rendered with after=true (boats follow their `after` paths), or `result`
 *    is rendered instead when given.
 *
 * Headings: 0 = east, 90 = south, 180 = west, 270 = north (screen coordinates).
 * Wind "dir" is the screen direction the wind blows TOWARD (90 = from north).
 */
(function (global) {
  'use strict';

  const Q = [];
  const add = q => Q.push(q);

  /* Shared geometry */
  const CHANNEL_LAND = [
    '0,0 250,0 232,120 262,260 236,400 250,500 0,500',
    '800,0 560,0 580,140 552,280 576,420 560,500 800,500'
  ];

  /* ============================================================ */
  /*  A. Väistäminen päivällä                                     */
  /* ============================================================ */

  add({
    id: 'd1', cat: 'day',
    q: 'Kaksi moottorivenettä lähestyy toisiaan suoraan vastakkain. Miten tilanne ratkaistaan?',
    options: [
      'Molemmat kääntyvät oikealle',
      'Molemmat kääntyvät vasemmalle',
      'Pienempi vene väistää',
      'Nopeampi vene väistää'
    ],
    answer: 0,
    explain: 'Kun kaksi konealusta kohtaa vastakkaisilla tai lähes vastakkaisilla kursseilla, kummankin on muutettava kurssiaan oikealle (styyrpuuriin) niin, että alukset sivuuttavat toisensa vasemmalta puolelta. Kumpikaan ei ole kurssinsa pitävä alus – molemmat väistävät.',
    rule: 'Meriteiden säännöt, sääntö 14',
    scene: {
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'starboard', dist: 170 },
        { label: 'A', x: 400, y: 60, heading: 90, after: 'starboard', dist: 170 }
      ],
      caption: 'Kohtaaminen vastakkaisilla kursseilla', afterCaption: 'Molemmat kääntyvät oikealle – sivuutus vasen kylki vasenta kylkeä vasten'
    }
  });

  add({
    id: 'd2', cat: 'day',
    q: 'Risteävät kurssit: moottorivene A lähestyy oikealta puoleltasi. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'Vene A väistää',
      'Molemmat kääntyvät oikealle',
      'Se väistää, joka ehtii ensin'
    ],
    answer: 0,
    explain: 'Kun kahden konealuksen kurssit risteävät, väistää se alus, jonka oikealla (styyrpuurin) puolella toinen alus on. Väistä selvästi ja ajoissa, mieluiten kääntymällä oikealle toisen aluksen perän taakse. Vältä kääntymästä toisen aluksen keulan editse.',
    rule: 'Sääntö 15',
    scene: {
      boats: [
        { you: true, x: 300, y: 440, heading: 270, after: 'starboard', dist: 160 },
        { label: 'A', x: 660, y: 170, heading: 180, after: 'straight', dist: 200 }
      ],
      caption: 'Risteävät kurssit – A tulee oikealta', afterCaption: 'Sinä väistät: käännyt oikealle ja menet A:n perän taakse'
    }
  });

  add({
    id: 'd3', cat: 'day',
    q: 'Risteävät kurssit: moottorivene A lähestyy vasemmalta puoleltasi. Miten toimit?',
    options: [
      'Pidän kurssini ja nopeuteni, A väistää',
      'Käännyn vasemmalle A:n taakse',
      'Hidastan ja väistän',
      'Molemmat kääntyvät vasemmalle'
    ],
    answer: 0,
    explain: 'Vene A näkee sinut oikealla puolellaan, joten A väistää. Sinä olet kurssinsa pitävä alus: pidä kurssi ja nopeus, jotta väistäjä voi ennakoida liikkeesi. Jos väistäjä ei selvästi toimi, sinun on itse ryhdyttävä toimiin – älä silloin käänny vasemmalle kohti alusta, joka on vasemmalla puolellasi.',
    rule: 'Säännöt 15 ja 17',
    scene: {
      boats: [
        { you: true, x: 520, y: 440, heading: 270, after: 'straight', dist: 140 },
        { label: 'A', x: 120, y: 170, heading: 0, after: 'starboard', dist: 170 }
      ],
      caption: 'Risteävät kurssit – A tulee vasemmalta', afterCaption: 'A väistää kääntymällä oikealle perääsi; sinä pidät kurssisi'
    }
  });

  add({
    id: 'd4', cat: 'day',
    q: 'Moottorivene (sinä) ja purjeilla kulkeva purjevene A risteävät. A tulee vasemmaltasi. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'A väistää',
      'Kumpikin pitää kurssinsa',
      'Molemmat kääntyvät oikealle'
    ],
    answer: 0,
    explain: 'Konealus väistää purjealusta riippumatta siitä, kummalta puolelta purjevene tulee. "Oikealta tuleva pitää kurssinsa" koskee vain kahta konealusta. Poikkeukset: ohittava alus väistää aina, ja kapeassa väylässä purjealus ei saa estää alusta, joka voi kulkea turvallisesti vain väylässä.',
    rule: 'Sääntö 18',
    scene: {
      wind: { dir: 90 },
      boats: [
        { you: true, x: 520, y: 440, heading: 270, after: 'slow', dist: 140 },
        { label: 'A', kind: 'sail', sail: 'starboard', x: 120, y: 190, heading: 0, after: 'straight', dist: 260 }
      ],
      caption: 'Moottorivene ja purjevene risteävät', afterCaption: 'Sinä väistät: hidastat tai käännyt selvästi ja päästät purjeveneen editsesi'
    }
  });

  add({
    id: 'd5', cat: 'day',
    q: 'Purjevene A lähestyy vasemmaltasi. Sen purjeet ovat alhaalla ja se kulkee moottorilla. Kumpi väistää?',
    options: [
      'A väistää',
      'Sinä väistät',
      'Molemmat kääntyvät oikealle',
      'Kumpikaan ei väistä'
    ],
    answer: 0,
    explain: 'Purjealus, joka kulkee konevoimalla, on sääntöjen mukaan konealus – purjeet alhaalla sen tunnistaa helposti. Jos purjeet olisivat ylhäällä ja moottori kävisi, veneen tulisi näyttää mustaa kartiota kärki alaspäin. Kahden konealuksen risteävässä tilanteessa väistää se, jonka oikealla puolella toinen on, eli A.',
    rule: 'Säännöt 3, 15 ja 25 e',
    scene: {
      boats: [
        { you: true, x: 520, y: 440, heading: 270, after: 'straight', dist: 140 },
        { label: 'A', kind: 'sail', x: 120, y: 190, heading: 0, after: 'starboard', dist: 170 }
      ],
      caption: 'Purjevene kulkee moottorilla, purjeet alhaalla', afterCaption: 'A on konealus ja väistää kääntymällä oikealle'
    }
  });

  add({
    id: 'd6', cat: 'day',
    q: 'Lähestyt edelläsi samaan suuntaan kulkevaa hitaampaa venettä A takaapäin. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'A väistää',
      'Se, jolla toinen on oikealla puolella',
      'Kumpikaan, jos nopeusero on pieni'
    ],
    answer: 0,
    explain: 'Ohittava alus on aina väistämisvelvollinen ja pysyy sellaisena, kunnes ohitus on kokonaan ohi. Ohittaja saa valita puolen, mutta pitää riittävän etäisyyden ja välttää haitallisen aallokon aiheuttamista. Ohitettava pitää kurssinsa ja nopeutensa.',
    rule: 'Sääntö 13',
    scene: {
      boats: [
        { you: true, x: 110, y: 300, heading: 0, after: 'swerveL', dist: 520, dur: 5 },
        { label: 'A', x: 420, y: 300, heading: 0, after: 'straight', dist: 120, dur: 5 }
      ],
      caption: 'Ohitustilanne', afterCaption: 'Sinä ohitat ja väistät – riittävä etäisyys, A pitää kurssinsa'
    }
  });

  add({
    id: 'd17', cat: 'day',
    q: 'Olet moottorivene ja lähestyt edelläsi samaan suuntaan purjeilla kulkevaa purjevenettä A takaapäin. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'A väistää',
      'Molemmat kääntyvät oikealle',
      'Kumpikaan ei väistä'
    ],
    answer: 0,
    explain: 'Ohittava alus väistää aina, ja ohittamissääntö pätee myös silloin, kun ohitettava on purjevene. Vaikka konealus muuten väistää purjealusta, tässä väistämisvelvollisuus perustuu ohittamiseen: ohita riittävän kaukaa kummalta puolelta tahansa ja vältä haitallista aallokkoa. Purjevene pitää kurssinsa ja nopeutensa.',
    rule: 'Säännöt 13 ja 18',
    scene: {
      wind: { dir: 90 },
      boats: [
        { you: true, x: 110, y: 300, heading: 0, after: 'swerveL', dist: 520, dur: 5 },
        { label: 'A', kind: 'sail', sail: 'starboard', x: 420, y: 300, heading: 0, after: 'straight', dist: 110, dur: 5 }
      ],
      caption: 'Moottorivene ohittaa purjeveneen', afterCaption: 'Sinä ohitat ja väistät riittävän kaukaa; purjevene pitää kurssinsa'
    }
  });

  add({
    id: 'd7', cat: 'day',
    q: 'Purjevene A ohittaa sinut takaapäin. Olet moottorivene. Kumpi väistää?',
    options: [
      'A väistää',
      'Sinä väistät',
      'Molemmat väistävät',
      'Kumpikaan ei väistä'
    ],
    answer: 0,
    explain: 'Ohittamissääntö menee alustyyppien väistämisjärjestyksen edelle: ohittava alus väistää aina, myös silloin kun purjevene ohittaa moottoriveneen. Ohitettavan tulee pitää kurssinsa ja nopeutensa.',
    rule: 'Säännöt 13 ja 18',
    scene: {
      wind: { dir: 90 },
      boats: [
        { you: true, x: 430, y: 300, heading: 0, after: 'straight', dist: 110, dur: 5 },
        { label: 'A', kind: 'sail', sail: 'starboard', x: 110, y: 300, heading: 0, after: 'swerveL', dist: 540, dur: 5 }
      ],
      caption: 'Purjevene ohittaa moottoriveneen', afterCaption: 'Ohittava purjevene väistää; sinä pidät kurssisi'
    }
  });

  add({
    id: 'd8', cat: 'day',
    q: 'Kaksi purjevenettä purjehtii risteävillä kursseilla. Tuuli puhaltaa pohjoisesta (kuvassa ylhäältä). Kumpi väistää?',
    options: [
      'A väistää',
      'B väistää',
      'Se, joka on tuulen alla',
      'Molemmat kääntyvät oikealle'
    ],
    answer: 0,
    explain: 'Kun purjeveneillä on tuuli eri puolilta, väistää se, jolla tuuli on vasemmalta puolelta eli paapuurihalssilla oleva vene. Tuulenpuoli on isopurjeen vastakkainen puoli: A:n purje on oikealla, joten tuuli tulee vasemmalta. B:llä tuuli on oikealta, ja se pitää kurssinsa.',
    rule: 'Sääntö 12 a (i)',
    scene: {
      wind: { dir: 90 },
      boats: [
        { label: 'A', kind: 'sail', sail: 'starboard', x: 110, y: 200, heading: 0, after: 'port', dist: 170 },
        { label: 'B', kind: 'sail', sail: 'port', x: 640, y: 440, heading: 225, after: 'straight', dist: 220 }
      ],
      caption: 'Purjeveneet eri halsseilla', afterCaption: 'A (tuuli vasemmalta) väistää; B pitää kurssinsa'
    }
  });

  add({
    id: 'd9', cat: 'day',
    q: 'Kaksi purjevenettä samalla halssilla: tuuli molemmilla vasemmalta (pohjoisesta). Kurssit lähestyvät toisiaan. Kumpi väistää?',
    options: [
      'A väistää',
      'B väistää',
      'Se, jolla toinen on oikealla puolella',
      'Molemmat kääntyvät vasemmalle'
    ],
    answer: 0,
    explain: 'Kun purjeveneillä on tuuli samalta puolelta, väistää tuulen puolella oleva vene. Suojan puolella (tuulen alla) oleva vene pitää kurssinsa. A on lähempänä tuulen tulosuuntaa eli tuulen puolella.',
    rule: 'Sääntö 12 a (ii)',
    scene: {
      wind: { dir: 90 },
      boats: [
        { label: 'A', kind: 'sail', sail: 'starboard', x: 120, y: 140, heading: 20, after: 'port', dist: 170 },
        { label: 'B', kind: 'sail', sail: 'starboard', x: 130, y: 380, heading: 340, after: 'straight', dist: 200 }
      ],
      caption: 'Purjeveneet samalla halssilla', afterCaption: 'Tuulen puolella oleva A väistää nostamalla ylemmäs tuuleen'
    }
  });

  add({
    id: 'd10', cat: 'day',
    q: 'Kuljet pienveneellä kapeassa väylässä. Vastaan tulee iso rahtialus, joka voi kulkea turvallisesti vain väylässä. Miten toimit?',
    options: [
      'Siirryn ajoissa väylän oikeaan reunaan pois aluksen tieltä',
      'Pidän kurssini väylän keskellä, molemmat kääntyvät oikealle',
      'Pysähdyn väylän keskelle ja odotan',
      'Ajan aluksen keulan editse nopeasti'
    ],
    answer: 0,
    explain: 'Kapeassa väylässä kuljetaan väylän oikeaa reunaa. Alle 20 m alus tai purjealus ei saa estää sellaisen aluksen kulkua, joka voi navigoida turvallisesti vain väylän sisällä. Iso alus ei pysty väistämään matalikoiden vuoksi – pysy selvästi poissa sen tieltä ja varo sen aiheuttamaa imua ja aallokkoa.',
    rule: 'Sääntö 9',
    scene: {
      land: CHANNEL_LAND,
      boats: [
        { you: true, x: 420, y: 450, heading: 270, after: 'swerveR', dist: 230, swerve: 80 },
        { label: 'Rahtialus', kind: 'ship', x: 400, y: 120, heading: 90, after: 'straight', dist: 130, dur: 6 }
      ],
      caption: 'Kapea väylä – iso alus tulee vastaan', afterCaption: 'Siirryt ajoissa väylän oikeaan reunaan pois aluksen tieltä'
    }
  });

  add({
    id: 'd11', cat: 'day',
    q: 'Kalastusalus A troolaa (pyydykset vedessä, päivämerkkinä kaksi kartiota kärjet vastakkain). Se tulee vasemmaltasi. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'A väistää',
      'Kumpikin pitää kurssinsa',
      'Molemmat kääntyvät oikealle'
    ],
    answer: 0,
    explain: 'Kalastusta harjoittava alus (pyydykset vedessä, ohjailukyky rajoittunut) on väistämisjärjestyksessä konealuksen ja purjealuksen yläpuolella: molemmat väistävät sitä. Päivällä se näyttää kahta kartiota kärjet vastakkain, yöllä punaisen (troolari vihreän) ympäri näkyvän valon valkoisen yläpuolella. Varo myös pyydyksiä aluksen perässä.',
    rule: 'Säännöt 18 ja 26',
    scene: {
      boats: [
        { you: true, x: 110, y: 330, heading: 0, after: 'starboard', dist: 170 },
        { label: 'A', kind: 'fish', x: 560, y: 110, heading: 90, after: 'straight', dist: 120, dur: 6, badge: { kind: 'fishing', x: 660, y: 110 } }
      ],
      caption: 'Kalastusalus pyydykset vedessä', afterCaption: 'Sinä väistät: käännyt oikealle ja pidät etäisyyttä pyydyksiin'
    }
  });

  add({
    id: 'd12', cat: 'day',
    q: 'Alus A näyttää kahta mustaa palloa päällekkäin. Mitä se tarkoittaa ja kumpi väistää?',
    options: [
      'A on ohjailukyvytön – sinä väistät',
      'A on ankkurissa – voit ohittaa läheltä',
      'A kalastaa – A väistää sinua',
      'A on luotsialus – molemmat kääntyvät oikealle'
    ],
    answer: 0,
    explain: 'Kaksi mustaa palloa päällekkäin on ohjailukyvyttömän aluksen päivämerkki (yöllä kaksi punaista ympäri näkyvää valoa). Ohjailukyvytön alus ei esimerkiksi konevian vuoksi pysty väistämään, joten kaikki muut alukset väistävät sitä. Ankkurissa olevan aluksen merkki on yksi musta pallo.',
    rule: 'Säännöt 18 ja 27 a',
    scene: {
      boats: [
        { you: true, x: 110, y: 300, heading: 0, after: 'starboard', dist: 170 },
        { label: 'A', kind: 'power', scale: 1.3, x: 560, y: 300, heading: 110, still: true, after: 'hold', badge: { kind: 'nuc', x: 660, y: 150 } }
      ],
      caption: 'Alus näyttää kahta mustaa palloa', afterCaption: 'Sinä väistät ohjailukyvytöntä alusta selvällä kurssinmuutoksella'
    }
  });

  add({
    id: 'd13', cat: 'day',
    q: 'Kuljet kapeassa väylässä ja vastaan tulee toinen vene. Kummalla puolella väylää kuljet?',
    options: [
      'Väylän oikealla reunalla',
      'Väylän vasemmalla reunalla',
      'Väylän keskellä',
      'Ei ole väliä, kunhan nopeus on pieni'
    ],
    answer: 0,
    explain: 'Kapeassa väylässä kuljetaan niin lähellä väylän oikeaa reunaa kuin se on turvallista. Näin kohtaavat alukset sivuuttavat toisensa luontevasti vasen kylki vasenta kylkeä vasten eikä kohtaamisessa synny epäselvyyttä.',
    rule: 'Sääntö 9 a',
    scene: {
      land: CHANNEL_LAND,
      boats: [
        { you: true, x: 400, y: 450, heading: 270, after: 'swerveR', dist: 260, swerve: 70 },
        { label: 'B', x: 410, y: 60, heading: 90, after: 'swerveR', dist: 260, swerve: 70 }
      ],
      caption: 'Kapea väylä – kohtaaminen', afterCaption: 'Molemmat kulkevat omaa oikeaa reunaansa'
    }
  });

  add({
    id: 'd14', cat: 'day',
    q: 'Purjevene A tulee suoraan vastaan purjeilla. Olet moottorivene. Miten toimitaan?',
    options: [
      'Sinä väistät, A pitää kurssinsa',
      'Molemmat kääntyvät oikealle',
      'A väistää',
      'Molemmat pysähtyvät'
    ],
    answer: 0,
    explain: 'Kohtaamissääntö "molemmat kääntyvät oikealle" koskee vain kahta konealusta. Kun konealus kohtaa purjealuksen, konealus väistää ja purjealus pitää kurssinsa. Tee väistö selvästi ja ajoissa, yleensä kääntymällä oikealle, jotta purjeveneen on helppo ymmärtää aikeesi.',
    rule: 'Säännöt 14 ja 18',
    scene: {
      wind: { dir: 0 },
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'starboard', dist: 170 },
        { label: 'A', kind: 'sail', sail: 'port', x: 400, y: 60, heading: 90, after: 'straight', dist: 150 }
      ],
      caption: 'Purjevene vastaan', afterCaption: 'Konealus väistää selvästi oikealle; purjevene pitää kurssinsa'
    }
  });

  add({
    id: 'd16', cat: 'day',
    q: 'Kapeikossa kulkee vaijerilossi rannasta rantaan ja se on juuri lähtenyt liikkeelle. Miten toimit?',
    options: [
      'Pysähdyn ja odotan, kunnes lossi on rannassa',
      'Ajan lossin editse ennen kuin se ehtii väylälle',
      'Ajan lossin ja rannan välistä sen takaa',
      'Jatkan suoraan, lossi väistää minua'
    ],
    answer: 0,
    explain: 'Kaksi mustaa palloa päällekkäin on lossin päivämerkki. Lossi kulkee vaijerin varassa eikä voi väistää, joten muut vesikulkuneuvot väistävät lossia. Liikkuvan lossin editse ei saa ajaa, eikä lossin ja rannan välistä, koska vaijeri nousee lähelle pintaa lossin kummallakin puolella. Pysähdy ja odota, että lossi on kiinni rannassa.',
    rule: 'Vesiliikennelaki – lossi',
    scene: {
      land: CHANNEL_LAND,
      extra: '<line x1="250" y1="200" x2="560" y2="200" stroke="rgba(20,30,50,0.5)" stroke-width="2" stroke-dasharray="4 5"/>',
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'hold' },
        { label: 'Lossi', kind: 'ferry', x: 300, y: 200, heading: 0, after: 'straight', dist: 200, dur: 6, badge: { kind: 'ferry', x: 300, y: 90 } }
      ],
      caption: 'Vaijerilossi kapeikossa', afterCaption: 'Pysähdyt ja odotat, että lossi on rannassa'
    }
  });

  /* ============================================================ */
  /*  B. Yöllä – valot                                             */
  /* ============================================================ */

  add({
    id: 'n1', cat: 'night',
    q: 'Yöllä näet suoraan edessäsi punaisen ja vihreän valon vierekkäin ja niiden yläpuolella valkoisen valon. Mikä tilanne on ja miten toimit?',
    options: [
      'Konealus tulee vastaan – molemmat kääntyvät oikealle',
      'Purjevene tulee vastaan – pidän kurssini',
      'Alus on ankkurissa – ohitan sen läheltä',
      'Alus kulkee poispäin – ohitan sen'
    ],
    answer: 0,
    explain: 'Molemmat sivuvalot yhtä aikaa tarkoittavat, että alus tulee kohti: näet sen keulan, joten sen vihreä oikea kylki on sinun vasemmallasi ja punainen vasen kylki oikeallasi. Valkoinen mastovalo niiden yläpuolella kertoo, että kyseessä on konealus. Kaksi konealusta vastakkain: molemmat kääntyvät oikealle.',
    rule: 'Säännöt 14, 21 ja 23',
    scene: { type: 'view', lights: [['g', -45, 0], ['r', 45, 0], ['w', 0, -60]], hull: true, caption: 'Mitä näet?' },
    result: {
      night: true,
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'starboard', dist: 170 },
        { label: 'A', x: 400, y: 60, heading: 90, after: 'starboard', dist: 170 }
      ],
      afterCaption: 'Tilanne ylhäältä: molemmat kääntyvät oikealle'
    }
  });

  add({
    id: 'n2', cat: 'night',
    q: 'Näet oikealla edessä punaisen valon ja sen yläpuolella valkoisen valon. Valot liikkuvat hitaasti vasemmalle. Kumpi väistää?',
    options: [
      'Sinä väistät',
      'Toinen alus väistää',
      'Molemmat kääntyvät oikealle',
      'Kumpikaan ei väistä'
    ],
    answer: 0,
    explain: 'Punainen sivuvalo näkyy aluksen vasemmalta puolelta: alus kulkee oikealtasi vasemmalle ja on siis oikealla puolellasi. Risteävässä tilanteessa sinä väistät. Muistisääntö: punainen valo = stop, väistä. Toinen alus näkee sinun vihreän valosi ja pitää kurssinsa.',
    rule: 'Säännöt 15 ja 21',
    scene: { type: 'view', cx: 580, cy: 235, drift: -1, lights: [['r', 0, 0], ['w', 14, -58]], hull: true, hullW: 60, caption: 'Valot liikkuvat oikealta vasemmalle' },
    result: {
      night: true,
      boats: [
        { you: true, x: 300, y: 440, heading: 270, after: 'starboard', dist: 160 },
        { label: 'A', x: 660, y: 170, heading: 180, after: 'straight', dist: 200 }
      ],
      afterCaption: 'Tilanne ylhäältä: sinä väistät oikealle A:n perän taakse'
    }
  });

  add({
    id: 'n3', cat: 'night',
    q: 'Näet vasemmalla edessä vihreän valon ja sen yläpuolella valkoisen valon. Valot liikkuvat hitaasti oikealle. Kumpi väistää?',
    options: [
      'Toinen alus väistää',
      'Sinä väistät',
      'Molemmat kääntyvät vasemmalle',
      'Kumpikaan ei väistä'
    ],
    answer: 0,
    explain: 'Vihreä sivuvalo näkyy aluksen oikealta puolelta: alus kulkee vasemmaltasi oikealle, ja sinä olet sen oikealla puolella. Se on väistämisvelvollinen ja näkee sinun punaisen valosi. Sinä pidät kurssisi ja nopeutesi, mutta seuraat, että se todella väistää.',
    rule: 'Säännöt 15, 17 ja 21',
    scene: { type: 'view', cx: 220, cy: 235, drift: 1, lights: [['g', 0, 0], ['w', -14, -58]], hull: true, hullW: 60, caption: 'Valot liikkuvat vasemmalta oikealle' },
    result: {
      night: true,
      boats: [
        { you: true, x: 520, y: 440, heading: 270, after: 'straight', dist: 140 },
        { label: 'A', x: 120, y: 170, heading: 0, after: 'starboard', dist: 170 }
      ],
      afterCaption: 'Tilanne ylhäältä: A väistää, sinä pidät kurssisi'
    }
  });

  add({
    id: 'n4', cat: 'night',
    q: 'Näet edessäsi vain yhden valkoisen valon, joka etääntyy hitaasti samaan suuntaan kuin sinä kuljet. Mikä tilanne on?',
    options: [
      'Aluksen perävalo – olen ohittamassa ja väistän',
      'Alus tulee vastaan – molemmat kääntyvät oikealle',
      'Purjevene risteää edestä – minä väistän',
      'Majakka – ei vaikuta kurssiini'
    ],
    answer: 0,
    explain: 'Yksittäinen valkoinen valo, joka liikkuu samaan suuntaan kanssasi, on aluksen perävalo (näkyy 135° sektorissa taaksepäin). Olet lähestymässä alusta takaa eli ohittamassa, ja ohittava väistää aina. Huomaa: paikallaan oleva yksittäinen valkoinen valo voi olla myös ankkurissa oleva alus tai alle 7 m vene.',
    rule: 'Säännöt 13 ja 21',
    scene: { type: 'view', cx: 400, cy: 250, lights: [['w', 0, 0]], hull: true, hullW: 30, caption: 'Yksi valkoinen valo edessä' },
    result: {
      night: true,
      boats: [
        { you: true, x: 110, y: 300, heading: 0, after: 'swerveL', dist: 520, dur: 5 },
        { label: 'A', x: 420, y: 300, heading: 0, after: 'straight', dist: 120, dur: 5 }
      ],
      afterCaption: 'Tilanne ylhäältä: näet A:n perävalon – sinä ohitat ja väistät'
    }
  });

  add({
    id: 'n5', cat: 'night',
    q: 'Näet edessäsi punaisen ja vihreän valon vierekkäin, mutta ei valkoista valoa niiden yläpuolella. Mikä alus ja kumpi väistää?',
    options: [
      'Purjevene tulee vastaan – minä väistän',
      'Konealus tulee vastaan – molemmat kääntyvät oikealle',
      'Alus on ankkurissa – ohitan sen',
      'Kalastusalus – minä väistän'
    ],
    answer: 0,
    explain: 'Purjehtiva purjevene näyttää vain sivuvalot ja perävalon – ei mastovaloa. Pelkät punainen ja vihreä valo tarkoittavat siis vastaan purjehtivaa purjevenettä. Konealus väistää purjealusta. Purjevene voi näyttää sivuvalot myös yhdistettynä kolmivärilyhtynä maston huipussa.',
    rule: 'Säännöt 18 ja 25',
    scene: { type: 'view', lights: [['g', -40, 0], ['r', 40, 0]], hull: true, caption: 'Punainen ja vihreä, ei valkoista' },
    result: {
      night: true,
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'starboard', dist: 170 },
        { label: 'A', kind: 'sail', sail: 'port', x: 400, y: 60, heading: 90, after: 'straight', dist: 150 }
      ],
      afterCaption: 'Tilanne ylhäältä: konealus väistää, purjevene pitää kurssinsa'
    }
  });

  add({
    id: 'n6', cat: 'night',
    q: 'Näet aluksen, jonka mastossa on punainen valo ja sen alapuolella valkoinen valo, sekä sivuvalot. Mikä alus ja kumpi väistää?',
    options: [
      'Kalastusalus – minä väistän',
      'Luotsialus – voin ohittaa läheltä',
      'Ohjailukyvytön alus – kaikki väistävät sitä',
      'Hinaaja – varon hinausköyttä'
    ],
    answer: 0,
    explain: 'Punainen ympäri näkyvä valo valkoisen yläpuolella on kalastusta harjoittavan aluksen (muu kuin troolaus) valo; troolarilla vihreä valkoisen yläpuolella. Kun alus liikkuu, se näyttää myös sivuvalot ja perävalon. Sekä kone- että purjealus väistävät kalastavaa alusta. Luotsialuksen tunnus on päinvastainen: valkoinen punaisen yläpuolella.',
    rule: 'Säännöt 18 ja 26',
    scene: { type: 'view', lights: [['r', 0, -82], ['w', 0, -52], ['g', -42, 0], ['r', 42, 0]], hull: true, hullW: 80, caption: 'Punainen valkoisen yläpuolella' },
    result: {
      night: true,
      boats: [
        { you: true, x: 110, y: 330, heading: 0, after: 'starboard', dist: 170 },
        { label: 'A', kind: 'fish', x: 560, y: 110, heading: 90, after: 'straight', dist: 120, dur: 6, lights: [['r', 10, -50], ['w', 10, -20], ['r', 0, -13], ['g', 0, 13], ['w', -40, 0]] }
      ],
      afterCaption: 'Tilanne ylhäältä: sinä väistät kalastusalusta ja sen pyydyksiä'
    }
  });

  add({
    id: 'n7', cat: 'night',
    q: 'Näet kaksi punaista ympäri näkyvää valoa päällekkäin, ei muita valoja. Mitä se tarkoittaa?',
    options: [
      'Ohjailukyvytön alus – väistän sitä',
      'Kalastusalus – väistän sitä',
      'Ankkurissa oleva alus – ohitan läheltä',
      'Kulku satamaan on kielletty'
    ],
    answer: 0,
    explain: 'Kaksi punaista ympäri näkyvää valoa pystysuunnassa on ohjailukyvyttömän aluksen valotunnus. Alus ei esimerkiksi konevian vuoksi pysty väistämään, joten kaikki muut väistävät sitä. Jos alus liikkuu veden suhteen, se näyttää lisäksi sivuvalot ja perävalon – tässä niitä ei näy, joten alus ei liiku.',
    rule: 'Sääntö 27 a',
    scene: { type: 'view', lights: [['r', 0, -85], ['r', 0, -50]], hull: true, hullW: 70, caption: 'Kaksi punaista päällekkäin' }
  });

  add({
    id: 'n8', cat: 'night',
    q: 'Näet kolme ympäri näkyvää valoa päällekkäin: punainen, valkoinen, punainen. Mikä alus?',
    options: [
      'Ohjailukyvyltään rajoitettu alus',
      'Luotsialus',
      'Vaarallista lastia kuljettava alus',
      'Ohjailukyvytön alus'
    ],
    answer: 0,
    explain: 'Punainen–valkoinen–punainen pystysuunnassa on ohjailukyvyltään rajoitetun aluksen tunnus, esimerkiksi ruoppaaja, kaapelinlaskija tai sukellustyötä tekevä alus. Sen työ estää sitä väistämästä, joten kone- ja purjealus väistävät sitä. Ruoppaajalla voi lisäksi olla kaksi vihreää valoa sillä puolella, jolta sen saa ohittaa, ja kaksi punaista esteen puolella.',
    rule: 'Sääntö 27 b',
    scene: { type: 'view', lights: [['r', 0, -110], ['w', 0, -75], ['r', 0, -40]], hull: true, hullW: 90, caption: 'Punainen – valkoinen – punainen' }
  });

  add({
    id: 'n9', cat: 'night',
    q: 'Näet yhden valkoisen ympäri näkyvän valon, joka ei liiku suhteessa rantaan. Mikä se todennäköisesti on ja miten toimit?',
    options: [
      'Ankkurissa oleva alus – kierrän sen kaukaa',
      'Vastaan tuleva konealus – käännyn oikealle',
      'Pohjoisviitta – kierrän pohjoispuolelta',
      'Aluksen perävalo – ohitan sen'
    ],
    answer: 0,
    explain: 'Alle 50 m alus näyttää ankkurissa yhden valkoisen ympäri näkyvän valon. Paikallaan pysyvä valkoinen valo on todennäköisesti ankkurissa oleva alus – tai mahdollisesti alle 7 m vene, joka saa näyttää pelkkää valkoista valoa. Kierrä riittävän kaukaa, sillä ankkuriketju voi ulottua kauas keulan edelle.',
    rule: 'Sääntö 30',
    scene: { type: 'view', cx: 470, cy: 230, lights: [['w', 0, -20]], hull: true, hullW: 55, caption: 'Valo pysyy paikallaan' }
  });

  add({
    id: 'n10', cat: 'night',
    q: 'Näet aluksen, jolla on kaksi valkoista mastovaloa päällekkäin ja punainen sivuvalo. Kauempana sen perässä näkyy toinen punainen valo ilman mastovaloa. Mikä tilanne?',
    options: [
      'Hinaaja hinaa – en aja alusten välistä',
      'Kaksi erillistä alusta – väistän vain ensimmäistä',
      'Luotsialus ja luotsattava alus',
      'Kalastusalus ja sen pyydysmerkki'
    ],
    answer: 0,
    explain: 'Kaksi (yli 200 m hinauksessa kolme) mastovaloa pystysuunnassa on hinaavan aluksen tunnus. Perästä katsottuna hinaajalla on lisäksi keltainen hinausvalo perävalon yläpuolella. Hinattava näyttää vain sivuvalot ja perävalon. Hinausköysi on alusten välissä usein veden pinnan alla näkymättömissä – älä koskaan aja hinaajan ja hinattavan välistä.',
    rule: 'Sääntö 24',
    scene: {
      type: 'view',
      groups: [
        { cx: 300, cy: 235, drift: -1, hull: true, hullW: 55, lights: [['r', 0, 0], ['w', 10, -60], ['w', 10, -88]] },
        { cx: 560, cy: 240, drift: -1, hull: true, hullW: 60, lights: [['r', 0, 0]] }
      ],
      caption: 'Kaksi mastovaloa + punainen, perässä toinen punainen'
    },
    result: {
      night: true,
      boats: [
        { you: true, x: 420, y: 450, heading: 270, after: 'slow', dist: 120 },
        { label: 'Hinaaja', kind: 'tug', x: 560, y: 180, heading: 180, after: 'straight', dist: 150, dur: 6, lights: [['r', 0, -11], ['g', 0, 11], ['w', 8, 0], ['w', -8, 0], ['y', -30, 0], ['r', -120, -14], ['g', -120, 14], ['w', -200, 0]] }
      ],
      afterCaption: 'Tilanne ylhäältä: hinausköysi on alusten välissä – odota, että koko hinaus on ohi'
    }
  });

  add({
    id: 'n11', cat: 'night',
    q: 'Mitkä valot alle 12 metrin moottoriveneen on näytettävä kulussa yöllä?',
    options: [
      'Sivuvalot sekä mastovalo ja perävalo, tai sivuvalot ja yksi valkoinen ympäri näkyvä valo',
      'Pelkkä valkoinen ympäri näkyvä valo riittää aina, koosta riippumatta',
      'Punainen valo oikealla, vihreä vasemmalla ja valkoinen perävalo',
      'Vain sivuvalot, ei valkoista valoa lainkaan'
    ],
    answer: 0,
    explain: 'Alle 12 m konealus saa näyttää mastovalon ja perävalon sijasta yhden valkoisen ympäri näkyvän valon sekä sivuvalot. Sivuvalot: punainen vasemmalla, vihreä oikealla, kumpikin 112,5° sektorissa; perävalo valkoinen 135° taaksepäin. Alle 7 m vene, jonka nopeus on enintään 7 solmua, saa näyttää pelkkää valkoista ympäri näkyvää valoa, mutta sivuvalot on näytettävä, jos se on mahdollista.',
    rule: 'Säännöt 21 ja 23',
    scene: { type: 'sectors', quiz: true, caption: 'Oma vene alle 12 m, kulussa yöllä' },
    result: { type: 'sectors', caption: 'Oman veneen kulkuvalot ja niiden sektorit' }
  });

  /* Finnish spars carry reflective tape instead of lights: blue stands for black, yellow for yellow,
     red and green for the lateral colours. The pattern reads top→bottom like the day colours. */
  const cardinalReflect = (id, reflectors, name, side, dangerSide, pattern) => add({
    id, cat: 'night',
    q: 'Yöllä valonheittimesi osuu viittaan ja sen heijastimet loistavat näin. Mikä merkki ja miltä puolelta kierrät sen?',
    options: [
      `${name} – kierrän sen ${side}`,
      ...['Pohjoisviitta – kierrän sen pohjoispuolelta', 'Itäviitta – kierrän sen itäpuolelta', 'Eteläviitta – kierrän sen eteläpuolelta', 'Länsiviitta – kierrän sen länsipuolelta'].filter(o => !o.startsWith(name))
    ],
    answer: 0,
    explain: `Suomen viitoissa ei ole valoja vaan heijastimet, jotka näkyvät valonheittimen tai lampun valossa. Kardinaaliviitoissa mustaa väriä vastaa sininen heijastin ja keltaista keltainen, samassa järjestyksessä kuin päivävärit: ${pattern}. Tämä on ${name.toLowerCase()}: vaara on merkistä ${dangerSide}, joten merkki kierretään ${side}.`,
    rule: 'Suomen viitoitus – heijastimet',
    scene: { type: 'mark', night: true, bands: ['black', 'yellow'], reflectors, caption: 'Viitta yöllä valonheittimen valossa' }
  });
  cardinalReflect('n12', ['blue', 'yellow'], 'Pohjoisviitta', 'pohjoispuolelta', 'etelään', 'sininen ylhäällä ja keltainen alhaalla');
  cardinalReflect('n13', ['blue', 'yellow', 'blue'], 'Itäviitta', 'itäpuolelta', 'länteen', 'sininen–keltainen–sininen');
  cardinalReflect('n14', ['yellow', 'blue'], 'Eteläviitta', 'eteläpuolelta', 'pohjoiseen', 'keltainen ylhäällä ja sininen alhaalla');
  cardinalReflect('n15', ['yellow', 'blue', 'yellow'], 'Länsiviitta', 'länsipuolelta', 'itään', 'keltainen–sininen–keltainen');

  add({
    id: 'n17', cat: 'night',
    q: 'Yöllä valonheittimesi valossa viitan heijastin loistaa vihreänä. Mikä merkki ja kummalle puolelle jätät sen väylän suuntaan kuljettaessa?',
    options: [
      'Vihreä lateraalimerkki – jätän sen oikealle',
      'Punainen lateraalimerkki – jätän sen vasemmalle',
      'Erikoismerkki – tarkistan kartasta',
      'Karimerkki – kierrän sen kaukaa'
    ],
    answer: 0,
    explain: 'Lateraaliviitoissa heijastin on viitan värinen: vihreä oikean puolen merkissä ja punainen vasemman puolen merkissä. Väylän suuntaan kuljettaessa vihreä jää oikealle. Pimeällä kannattaa hidastaa ja valaista viitat ajoissa, sillä heijastin näkyy vain, kun valo osuu siihen.',
    rule: 'Suomen viitoitus – heijastimet',
    scene: { type: 'mark', night: true, bands: ['green'], reflectors: ['green'], caption: 'Viitta yöllä valonheittimen valossa' },
    result: {
      night: true, compass: true,
      fairway: { x1: 400, y1: 470, x2: 400, y2: 40, lx: 415, ly: 70 },
      marks: [{ x: 320, y: 250, kind: 'red' }, { x: 480, y: 250, kind: 'green' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaan: punainen jää vasemmalle, vihreä oikealle'
    }
  });

  add({
    id: 'n16', cat: 'night',
    q: 'Yöllä valonheittimesi valossa viitan heijastin loistaa punaisena. Mikä merkki ja kummalle puolelle jätät sen väylän suuntaan kuljettaessa?',
    options: [
      'Punainen lateraalimerkki – jätän sen vasemmalle',
      'Vihreä lateraalimerkki – jätän sen oikealle',
      'Karimerkki – kierrän sen kaukaa',
      'Ankkurissa oleva alus – kierrän sen'
    ],
    answer: 0,
    explain: 'Suomen viitoissa ei ole valoja vaan heijastimet, ja lateraaliviitoissa heijastin on viitan värinen: punainen vasemman puolen merkissä ja vihreä oikean puolen merkissä. Väylän suuntaan kuljettaessa punainen jää vasemmalle ja vihreä oikealle. Valaistuja merkkejä ovat lähinnä isot poijut, reunamerkit ja loistot.',
    rule: 'Suomen viitoitus – heijastimet',
    scene: { type: 'mark', night: true, bands: ['red'], reflectors: ['red'], caption: 'Viitta yöllä valonheittimen valossa' },
    result: {
      night: true, compass: true,
      fairway: { x1: 400, y1: 470, x2: 400, y2: 40, lx: 415, ly: 70 },
      marks: [{ x: 320, y: 250, kind: 'red' }, { x: 480, y: 250, kind: 'green' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaan: punainen jää vasemmalle, vihreä oikealle'
    }
  });

  add({
    id: 'n18', cat: 'night',
    q: 'Kapeikossa näet kolme punaista valoa tasasivuisen kolmion muodossa kärki ylöspäin, ja ne liikkuvat hitaasti rannasta rantaan. Mikä alus ja miten toimit?',
    options: [
      'Lossi – pysähdyn ja odotan, kunnes se on rannassa',
      'Ohjailukyvytön alus – väistän sitä',
      'Kalastusalus – väistän sitä',
      'Hinaaja – varon hinausköyttä'
    ],
    answer: 0,
    explain: 'Yöllä ja huonossa näkyvyydessä lossi näyttää kolmea punaista valoa, jotka on asetettu tasasivuisen kolmion muotoon kärki ylöspäin. Lossi kulkee vaijerin varassa eikä voi väistää: pysähdy ja odota, että se on rannassa. Älä aja sen editse äläkä sen ja rannan välistä. Ohjailukyvyttömällä aluksella punaiset valot ovat pystysuorassa päällekkäin.',
    rule: 'Vesiliikennelaki – lossi',
    scene: { type: 'view', cx: 400, cy: 235, drift: 1, lights: [['r', 0, -60], ['r', -36, 4], ['r', 36, 4]], hull: true, hullW: 60, caption: 'Kolme punaista valoa kolmiossa' },
    result: {
      night: true,
      land: CHANNEL_LAND,
      extra: '<line x1="250" y1="200" x2="560" y2="200" stroke="rgba(255,255,255,0.25)" stroke-width="2" stroke-dasharray="4 5"/>',
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'hold' },
        { label: 'Lossi', kind: 'ferry', x: 300, y: 200, heading: 0, after: 'straight', dist: 200, dur: 6 }
      ],
      afterCaption: 'Tilanne ylhäältä: pysähdyt ja odotat lossin pääsyä rantaan'
    }
  });

  /* ============================================================ */
  /*  C. Merkit ja viitat                                          */
  /* ============================================================ */

  add({
    id: 'm1', cat: 'marks',
    q: 'Edessäsi on punainen viitta. Kuljet väylän suuntaan (mereltä satamaan). Kummalle puolelle jätät viitan?',
    options: [
      'Vasemmalle',
      'Oikealle',
      'Kummalle tahansa',
      'Pohjoispuolelle'
    ],
    answer: 0,
    explain: 'Suomi kuuluu IALA A -järjestelmään: väylän suuntaan kuljettaessa punaiset lateraalimerkit jäävät vasemmalle ja vihreät oikealle. Väylän nimellissuunta on merkitty merikarttaan nuolella ja kulkee yleensä mereltä satamaan tai maalle päin.',
    rule: 'IALA A -lateraalimerkit',
    scene: { type: 'mark', bands: ['red'], caption: 'Punainen viitta' },
    result: {
      compass: true,
      fairway: { x1: 400, y1: 470, x2: 400, y2: 40, lx: 415, ly: 70 },
      marks: [{ x: 320, y: 250, kind: 'red' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaan kuljettaessa punainen viitta jää vasemmalle'
    }
  });

  add({
    id: 'm2', cat: 'marks',
    q: 'Edessäsi on vihreä viitta. Kuljet väylän suuntaan. Kummalle puolelle jätät viitan?',
    options: [
      'Oikealle',
      'Vasemmalle',
      'Kummalle tahansa',
      'Eteläpuolelle'
    ],
    answer: 0,
    explain: 'Vihreä lateraalimerkki on väylän oikean puolen merkki. Väylän suuntaan kuljettaessa se jää oikealle puolellesi. Suomen viitoissa ei ole huippumerkkejä, joten väri ratkaisee: punainen vasemmalle, vihreä oikealle.',
    rule: 'IALA A -lateraalimerkit',
    scene: { type: 'mark', bands: ['green'], caption: 'Vihreä viitta' },
    result: {
      compass: true,
      fairway: { x1: 400, y1: 470, x2: 400, y2: 40, lx: 415, ly: 70 },
      marks: [{ x: 480, y: 250, kind: 'green' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaan kuljettaessa vihreä viitta jää oikealle'
    }
  });

  add({
    id: 'm3', cat: 'marks',
    q: 'Kuljet väylää satamasta merelle eli väylän nimellissuuntaa vastaan. Edessäsi on punainen viitta. Kummalle puolelle jätät sen?',
    options: [
      'Oikealle',
      'Vasemmalle',
      'Kummalle tahansa',
      'Kierrän sen kaukaa'
    ],
    answer: 0,
    explain: 'Lateraalimerkkien puolet on määritelty väylän nimellissuunnan mukaan. Kun kuljet nimellissuuntaa vastaan (esimerkiksi satamasta merelle), punaiset merkit jäävät oikealle ja vihreät vasemmalle. Tarkista aina kartasta, mihin suuntaan väylän nuoli osoittaa.',
    rule: 'IALA A -lateraalimerkit',
    scene: { type: 'mark', bands: ['red'], caption: 'Punainen viitta – kuljet väylän suuntaa vastaan' },
    result: {
      compass: true,
      fairway: { x1: 400, y1: 40, x2: 400, y2: 470, lx: 415, ly: 80 },
      marks: [{ x: 480, y: 250, kind: 'red' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaa vastaan kuljettaessa punainen jää oikealle'
    }
  });

  /* Finnish spar buoys (viitat) have no topmarks: the colour bands alone identify the mark. */
  const cardinalDay = (id, bands, name, side, danger, mnemonic, markKind, markPos, boat) => add({
    id, cat: 'marks',
    q: `Edessäsi on tämän näköinen viitta. Mikä merkki se on ja miltä puolelta kierrät sen?`,
    options: [
      `${name} – kierrän sen ${side}`,
      ...['Pohjoisviitta – kierrän sen pohjoispuolelta', 'Itäviitta – kierrän sen itäpuolelta', 'Eteläviitta – kierrän sen eteläpuolelta', 'Länsiviitta – kierrän sen länsipuolelta'].filter(o => !o.startsWith(name))
    ],
    answer: 0,
    explain: `${name}: ${mnemonic} Vaara (matalikko) on merkistä ${danger}, joten merkki kierretään ${side}. Kardinaalimerkin nimi kertoo aina, millä puolella merkkiä on turvallista vettä. Muistisääntö: musta osa kertoo suunnan – ylhäällä pohjoinen, alhaalla etelä, molemmissa päissä itä, keskellä länsi.`,
    rule: 'IALA A -kardinaalimerkit',
    scene: { type: 'mark', bands, caption: 'Viitta päivällä' },
    result: {
      compass: true,
      marks: [{ x: markPos[0], y: markPos[1], kind: markKind }],
      boats: [Object.assign({ you: true, after: 'straight', dist: 600, dur: 6 }, boat)],
      afterCaption: `${name} kierretään ${side}`
    }
  });
  cardinalDay('m4', ['black', 'yellow'], 'Pohjoisviitta', 'pohjoispuolelta', 'etelään',
    'musta yläosa ja keltainen alaosa.', 'N', [400, 180], { x: 80, y: 110, heading: 0 });
  cardinalDay('m5', ['yellow', 'black'], 'Eteläviitta', 'eteläpuolelta', 'pohjoiseen',
    'keltainen yläosa ja musta alaosa.', 'S', [400, 340], { x: 80, y: 420, heading: 0 });
  cardinalDay('m6', ['black', 'yellow', 'black'], 'Itäviitta', 'itäpuolelta', 'länteen',
    'musta–keltainen–musta eli mustat päät ja keltainen keskellä.', 'E', [490, 260], { x: 580, y: 470, heading: 270 });
  cardinalDay('m7', ['yellow', 'black', 'yellow'], 'Länsiviitta', 'länsipuolelta', 'itään',
    'keltainen–musta–keltainen eli musta vyö keskellä.', 'W', [310, 260], { x: 220, y: 470, heading: 270 });

  add({
    id: 'm8', cat: 'marks',
    q: 'Edessäsi on musta viitta, jossa on punainen vaakavyö. Mikä merkki ja miten kierrät sen?',
    options: [
      'Karimerkki – kierrän sen kaukaa',
      'Turvavesimerkki – voin ajaa läheltä',
      'Pohjoisviitta – kierrän pohjoispuolelta',
      'Erikoismerkki – ei vaikuta kurssiini'
    ],
    answer: 0,
    explain: 'Karimerkki (musta, punainen vaakavyö) merkitsee pienialaista vaaraa, jonka ympärillä on kulkukelpoista vettä. Vaara on suoraan merkin kohdalla tai aivan sen vieressä, joten kierrä merkki riittävän kaukaa – älä aja läheltä.',
    rule: 'IALA A -karimerkki',
    scene: { type: 'mark', bands: ['black', 'red', 'black'], caption: 'Musta viitta, punainen vyö' },
    result: {
      compass: true,
      marks: [{ x: 400, y: 260, kind: 'danger' }],
      boats: [{ you: true, x: 80, y: 300, heading: 0, after: 'swerveL', dist: 640, dur: 6, swerve: 110 }],
      afterCaption: 'Kierretään riittävän kaukaa – vaara on merkin kohdalla'
    }
  });

  add({
    id: 'm9', cat: 'marks',
    q: 'Edessäsi on puna-valkoinen pystyraidallinen viitta. Mikä merkki ja miten toimit?',
    options: [
      'Turvavesimerkki – ohitan kummalta puolelta tahansa',
      'Karimerkki – kierrän sen kaukaa',
      'Punainen lateraalimerkki – jätän vasemmalle',
      'Erikoismerkki – kielletty alue'
    ],
    answer: 0,
    explain: 'Turvavesimerkki (puna-valkoiset pystyraidat) osoittaa, että merkin ympärillä on joka puolella kulkukelpoista vettä. Se merkitsee esimerkiksi väylän alkua avomereltä tultaessa tai väylän keskilinjaa. Voit ohittaa sen kummalta puolelta tahansa.',
    rule: 'IALA A -turvavesimerkki',
    scene: { type: 'mark', stripes: true, caption: 'Puna-valkoiset pystyraidat' },
    result: {
      compass: true,
      fairway: { x1: 400, y1: 470, x2: 400, y2: 40, lx: 415, ly: 70 },
      marks: [{ x: 400, y: 250, kind: 'safe' }],
      boats: [{ you: true, x: 440, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Turvallista vettä joka puolella – ohitus kummalta puolelta tahansa'
    }
  });

  add({
    id: 'm10', cat: 'marks',
    q: 'Edessäsi on kokonaan keltainen viitta. Mitä merkki tarkoittaa?',
    options: [
      'Erikoismerkki – tarkistan merkityksen kartasta',
      'Karimerkki – kierrän sen kaukaa',
      'Vihreä lateraalimerkki – jätän oikealle',
      'Turvavesimerkki – ohitan kummalta puolelta tahansa'
    ],
    answer: 0,
    explain: 'Keltainen erikoismerkki ei ole varsinainen navigointimerkki, vaan se osoittaa karttaan merkityn erikoisalueen tai -kohteen: esimerkiksi kaapelin, putken, mittalaitteen, uimarannan, sotilasalueen tai kalanviljelylaitoksen rajan. Merkitys selviää merikartasta – pidä yleensä merkistä etäisyyttä.',
    rule: 'IALA A -erikoismerkki',
    scene: { type: 'mark', bands: ['yellow'], caption: 'Keltainen viitta' }
  });

  add({
    id: 'm11', cat: 'marks',
    q: 'Lähestyt linjataululinjaa. Alempi (etummainen) taulu näkyy ylemmän (takimmaisen) taulun vasemmalla puolella. Mihin suuntaan korjaat kurssia päästäksesi linjalle?',
    options: [
      'Vasemmalle',
      'Oikealle',
      'Pidän kurssini, olen linjalla',
      'Käännyn ympäri'
    ],
    answer: 0,
    explain: 'Linjataulut osoittavat väylän linjan: kun alempi (lähempi) ja ylempi (kauempi) taulu ovat täsmälleen päällekkäin, olet linjalla. Jos alempi taulu näkyy vasemmalla, olet linjasta oikealla ja korjaat vasemmalle. Muistisääntö: ohjaa aina alemman taulun puolelle.',
    rule: 'Linjamerkit',
    scene: { type: 'range', offset: -70, caption: 'Alempi taulu on ylemmän vasemmalla puolella' },
    result: { type: 'range', offset: -70, align: true, caption: 'Kurssi vasemmalle – taulut asettuvat päällekkäin' }
  });

  add({
    id: 'm12', cat: 'day',
    q: 'Kohtaat avovedellä vastaan tulevan moottoriveneen. Miltä puolelta sivuutat sen?',
    options: [
      'Jätän sen vasemmalle puolelleni',
      'Jätän sen oikealle puolelleni',
      'Kummalta puolelta tahansa',
      'Se riippuu veneiden koosta'
    ],
    answer: 0,
    explain: 'Kohtaamistilanteessa kumpikin konealus kääntyy oikealle, jolloin alukset sivuuttavat toisensa vasen kylki vasenta kylkeä vasten – vastaan tuleva vene jää vasemmalle puolellesi. Sama periaate kuin tieliikenteessä: pidä oikealla.',
    rule: 'Sääntö 14',
    scene: {
      boats: [
        { you: true, x: 400, y: 440, heading: 270, after: 'starboard', dist: 170 },
        { label: 'A', x: 420, y: 60, heading: 90, after: 'starboard', dist: 170 }
      ],
      caption: 'Kohtaaminen', afterCaption: 'Vastaan tuleva jää vasemmalle puolellesi'
    }
  });

  add({
    id: 'm13', cat: 'marks',
    q: 'Kuljet väylää merelle päin eli väylän nimellissuuntaa vastaan. Edessäsi on vihreä viitta. Kummalle puolelle jätät sen?',
    options: [
      'Vasemmalle',
      'Oikealle',
      'Kummalle tahansa',
      'Käännyn takaisin'
    ],
    answer: 0,
    explain: 'Väylän nimellissuuntaan kuljettaessa vihreä jää oikealle, mutta vastasuuntaan kuljettaessa puolet vaihtuvat: vihreä jää vasemmalle ja punainen oikealle. Nimellissuunta kulkee yleensä mereltä satamaan, joten merelle päin ajettaessa olet lähes aina vastasuunnassa.',
    rule: 'IALA A -lateraalimerkit',
    scene: { type: 'mark', bands: ['green'], caption: 'Vihreä viitta – kuljet väylän suuntaa vastaan' },
    result: {
      compass: true,
      fairway: { x1: 400, y1: 40, x2: 400, y2: 470, lx: 415, ly: 80 },
      marks: [{ x: 320, y: 250, kind: 'green' }],
      boats: [{ you: true, x: 400, y: 460, heading: 270, after: 'straight', dist: 330, dur: 6 }],
      afterCaption: 'Väylän suuntaa vastaan kuljettaessa vihreä jää vasemmalle'
    }
  });

  /* ------------------------------------------------------------ */
  /*  C2. Merkit kartalla – valitse turvallinen reitti              */
  /* ------------------------------------------------------------ */

  const ROUTE_OPTS = ['Reitti A', 'Reitti B', 'Reitti C', 'Reitti B tai C'];

  add({
    id: 'm14', cat: 'chart',
    q: 'Merikartalla on pohjoisviitta. Kuljet lännestä itään. Mikä reitti on turvallinen?',
    options: ROUTE_OPTS, answer: 0,
    explain: 'Pohjoisviitta kierretään pohjoispuolelta: turvallinen vesi on viitan pohjoispuolella ja vaara sen eteläpuolella, vaikka matalikkoa ei kartalta erottaisikaan. Reitti B kulkee suoraan viitan kohdalta ja reitti C sen eteläpuolelta eli vaara-alueella. Vain reitti A jättää viitan oikealle puolelle eli eteläpuolelleen.',
    rule: 'IALA A -kardinaalimerkit',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 420, y: 215, kind: 'N' }],
      routes: [
        { label: 'A', path: 'M80,150 L740,150', lx: 600, ly: 125 },
        { label: 'B', path: 'M80,150 Q250,215 420,215 Q590,215 740,150', lx: 600, ly: 205 },
        { label: 'C', path: 'M80,150 Q250,330 420,330 Q590,330 740,150', lx: 600, ly: 330 }
      ],
      boats: [{ you: true, x: 80, y: 150, heading: 0, still: true, after: 'route', path: 'M80,150 L740,150', dur: 6 }],
      caption: 'Merikartta – pohjoisviitta ja matalikko', afterCaption: 'Reitti A: pohjoisviitta jää eteläpuolelle, matalikko kierretään pohjoisesta'
    }
  });

  add({
    id: 'm15', cat: 'chart',
    q: 'Tulet mereltä satamaan väylän suuntaan. Kartalla on punaisia ja vihreitä lateraaliviittoja. Mikä reitti on oikea?',
    options: ROUTE_OPTS, answer: 0,
    explain: 'Väylän suuntaan kuljettaessa punaiset viitat jäävät vasemmalle ja vihreät oikealle, eli ajat merkkiparien välistä. Reitti B oikaisee punaisen viitan väärältä puolelta ja reitti C vihreän viitan väärältä puolelta – viittojen ulkopuolella on matalaa, vaikka sitä ei kartasta näkisi.',
    rule: 'IALA A -lateraalimerkit',
    scene: {
      chart: true, compass: true,
      land: ['0,0 800,0 800,70 560,60 400,90 240,60 0,70'],
      notes: [{ x: 400, y: 40, text: 'Satama', anchor: 'middle' }, { x: 400, y: 485, text: 'Meri', anchor: 'middle' }],
      fairway: { x1: 400, y1: 440, x2: 400, y2: 110, lx: 415, ly: 440, color: 'rgba(29,53,87,0.5)' },
      marks: [{ x: 330, y: 380, kind: 'red' }, { x: 470, y: 380, kind: 'green' }, { x: 310, y: 210, kind: 'red' }, { x: 450, y: 210, kind: 'green' }],
      routes: [
        { label: 'A', path: 'M400,470 L400,300 L380,110', lx: 400, ly: 300 },
        { label: 'B', path: 'M400,470 L400,400 Q320,290 255,210 L250,110', lx: 262, ly: 150 },
        { label: 'C', path: 'M400,470 L400,400 Q480,290 520,210 L530,110', lx: 540, ly: 150 }
      ],
      boats: [{ you: true, x: 400, y: 470, heading: 270, still: true, after: 'route', path: 'M400,470 L400,300 L380,110', dur: 6 }],
      caption: 'Merikartta – väylä satamaan', afterCaption: 'Reitti A: punaiset vasemmalle, vihreät oikealle'
    }
  });

  add({
    id: 'm16', cat: 'chart',
    q: 'Kartalla on itäviitta ja länsiviitta lähekkäin. Kuljet etelästä pohjoiseen. Mitä reittiä voit käyttää?',
    options: ['Reitti A tai B', 'Vain reitti A', 'Vain reitti B', 'Reitti C'], answer: 0,
    explain: 'Itäviitta kierretään itäpuolelta ja länsiviitta länsipuolelta – molemmat osoittavat turvallisen veden omalle puolelleen. Viittojen väliin jää siis vaara, jonka voit kiertää kummalta puolelta tahansa viittojen ulkopuolelta. Reitti C kulkee viittojen välistä suoraan vaaran yli.',
    rule: 'IALA A -kardinaalimerkit',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 500, y: 260, kind: 'E' }, { x: 300, y: 260, kind: 'W' }],
      routes: [
        { label: 'A', path: 'M400,470 C400,380 570,380 570,260 C570,140 400,140 400,50', lx: 600, ly: 260 },
        { label: 'B', path: 'M400,470 C400,380 230,380 230,260 C230,140 400,140 400,50', lx: 200, ly: 260 },
        { label: 'C', path: 'M400,470 L400,50', lx: 430, ly: 120 }
      ],
      boats: [{ you: true, x: 400, y: 470, heading: 270, still: true, after: 'route', path: 'M400,470 C400,380 570,380 570,260 C570,140 400,140 400,50', dur: 6 }],
      caption: 'Merikartta – itä- ja länsiviitta', afterCaption: 'Reitti A itäviitan itäpuolelta käy – samoin kävisi B länsiviitan länsipuolelta'
    }
  });

  add({
    id: 'm17', cat: 'chart',
    q: 'Rannan edustalla on eteläviitta. Kuljet idästä länteen. Mikä reitti on turvallinen?',
    options: ROUTE_OPTS, answer: 0,
    explain: 'Eteläviitta kierretään eteläpuolelta: vaara on viitan pohjoispuolella eli viitan ja rannan välissä. Reitti B kulkee suoraan viitan kohdalta ja reitti C sen pohjoispuolelta vaara-alueella. Reitti A jättää viitan pohjoispuolelleen eli omalle oikealle puolelle länteen ajettaessa.',
    rule: 'IALA A -kardinaalimerkit',
    scene: {
      chart: true, compass: true,
      land: ['0,0 800,0 800,120 620,140 430,110 240,140 0,120'],
      notes: [{ x: 400, y: 60, text: 'Ranta', anchor: 'middle' }],
      marks: [{ x: 400, y: 305, kind: 'S' }],
      routes: [
        { label: 'A', path: 'M740,370 L60,370', lx: 200, ly: 395 },
        { label: 'B', path: 'M740,370 Q560,305 400,305 Q240,305 60,370', lx: 200, ly: 318 },
        { label: 'C', path: 'M740,370 Q560,215 400,215 Q240,215 60,370', lx: 200, ly: 230 }
      ],
      boats: [{ you: true, x: 740, y: 370, heading: 180, still: true, after: 'route', path: 'M740,370 L60,370', dur: 6 }],
      caption: 'Merikartta – eteläviitta rannan edustalla', afterCaption: 'Reitti A: eteläviitta kierretään eteläpuolelta'
    }
  });

  add({
    id: 'm18', cat: 'chart',
    q: 'Lähdet satamasta merelle. Kartan nuoli näyttää väylän nimellissuunnan. Edessä on punainen viitta. Mikä reitti on oikea?',
    options: ['Reitti A', 'Reitti B', 'Kumpi tahansa', 'Käännyn takaisin satamaan'], answer: 0,
    explain: 'Väylän nimellissuunta kulkee kohti satamaa. Merelle ajat sitä vastaan, jolloin punainen viitta jätetään oikealle puolelle. Etelään ajettaessa oikea puoli on lännessä – eli ajat viitan itäpuolelta (reitti A). Reitti B jättäisi punaisen viitan vasemmalle eli veisi väylän ulkopuolelle.',
    rule: 'IALA A -lateraalimerkit',
    scene: {
      chart: true, compass: true,
      land: ['0,0 800,0 800,60 520,50 400,80 280,50 0,60'],
      notes: [{ x: 400, y: 36, text: 'Satama', anchor: 'middle' }, { x: 400, y: 485, text: 'Meri', anchor: 'middle' }],
      fairway: { x1: 560, y1: 440, x2: 560, y2: 120, lx: 575, ly: 440, color: 'rgba(29,53,87,0.5)' },
      marks: [{ x: 400, y: 265, kind: 'red' }],
      routes: [
        { label: 'A', path: 'M400,80 C400,180 470,200 470,265 C470,330 400,360 400,470', lx: 500, ly: 200 },
        { label: 'B', path: 'M400,80 C400,180 330,200 330,265 C330,330 400,360 400,470', lx: 300, ly: 200 }
      ],
      boats: [{ you: true, x: 400, y: 80, heading: 90, still: true, after: 'route', path: 'M400,80 C400,180 470,200 470,265 C470,330 400,360 400,470', dur: 6 }],
      caption: 'Merikartta – satamasta merelle', afterCaption: 'Väylän suuntaa vastaan punainen jää oikealle: reitti A'
    }
  });

  add({
    id: 'm19', cat: 'chart',
    q: 'Kartalla on linjataulupari ja niiden osoittama linja. Mitä reittiä ajat?',
    options: ['Reitti A', 'Reitti B', 'Reitti C', 'Mikä tahansa, kunhan taulut näkyvät'], answer: 0,
    explain: 'Linjataulut osoittavat turvallisen linjan: kun alempi ja ylempi taulu ovat päällekkäin, olet linjalla. Reitti A kulkee linjaa pitkin. Reitit B ja C poikkeavat linjalta, jonka ulkopuolella voi olla matalaa, vaikka taulut näkyisivätkin.',
    rule: 'Linjamerkit',
    scene: {
      chart: true, compass: true,
      land: ['0,0 800,0 800,90 600,100 400,70 200,100 0,90'],
      extra: '<line x1="400" y1="100" x2="400" y2="470" stroke="#1d3557" stroke-width="1.5" stroke-dasharray="3 5"/><rect x="394" y="88" width="12" height="12" fill="#1d3557"/><rect x="395" y="40" width="10" height="10" fill="#1d3557"/><line x1="400" y1="50" x2="400" y2="88" stroke="#1d3557" stroke-width="1.5"/>',
      notes: [{ x: 415, y: 50, text: 'Linjataulut' }],
      routes: [
        { label: 'A', path: 'M400,470 L400,110', lx: 430, ly: 420 },
        { label: 'B', path: 'M400,470 Q310,380 305,260 L360,110', lx: 240, ly: 400 },
        { label: 'C', path: 'M400,470 Q500,400 505,300 L440,110', lx: 580, ly: 420 }
      ],
      boats: [{ you: true, x: 400, y: 470, heading: 270, still: true, after: 'route', path: 'M400,470 L400,110', dur: 6 }],
      caption: 'Merikartta – linjataulut', afterCaption: 'Reitti A: pysy linjalla, taulut päällekkäin'
    }
  });

  add({
    id: 'm20', cat: 'chart',
    q: 'Kartalla on karimerkki. Kuljet etelästä pohjoiseen. Mitä reittiä voit käyttää?',
    options: ['Reitti A tai C', 'Vain reitti A', 'Vain reitti C', 'Reitti B'], answer: 0,
    explain: 'Karimerkki (kaksi palloa) merkitsee pienialaista vaaraa, joka on suoraan merkin kohdalla ja jonka ympärillä on kulkukelpoista vettä. Voit siis kiertää sen kummalta puolelta tahansa riittävän kaukaa – reitit A ja C käyvät. Reitti B kulkee suoraan merkin ja vaaran yli.',
    rule: 'IALA A -karimerkki',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 400, y: 260, kind: 'danger' }],
      routes: [
        { label: 'A', path: 'M400,470 C400,380 260,380 260,260 C260,140 400,140 400,50', lx: 230, ly: 260 },
        { label: 'B', path: 'M400,470 L400,50', lx: 430, ly: 120 },
        { label: 'C', path: 'M400,470 C400,380 540,380 540,260 C540,140 400,140 400,50', lx: 570, ly: 260 }
      ],
      boats: [{ you: true, x: 400, y: 470, heading: 270, still: true, after: 'route', path: 'M400,470 C400,380 260,380 260,260 C260,140 400,140 400,50', dur: 6 }],
      caption: 'Merikartta – karimerkki', afterCaption: 'Karimerkki kierretään kummalta puolelta tahansa, ei sen yli'
    }
  });

  add({
    id: 'm21', cat: 'chart',
    q: 'Kartalla on turvavesimerkki. Kuljet etelästä pohjoiseen. Mitä reittiä voit käyttää?',
    options: ['Reitti A tai B', 'Vain reitti A', 'Vain reitti B', 'Ei kumpaakaan – merkki kierretään kaukaa'], answer: 0,
    explain: 'Turvavesimerkki (rengas huippumerkkinä) osoittaa, että merkin ympärillä on joka puolella kulkukelpoista vettä. Se merkitsee usein väylän alkua tai keskilinjaa, ja sen saa ohittaa kummalta puolelta tahansa – molemmat reitit käyvät.',
    rule: 'IALA A -turvavesimerkki',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 400, y: 260, kind: 'safe' }],
      routes: [
        { label: 'A', path: 'M400,470 C400,380 300,380 300,260 C300,140 400,140 400,50', lx: 270, ly: 260 },
        { label: 'B', path: 'M400,470 C400,380 500,380 500,260 C500,140 400,140 400,50', lx: 530, ly: 260 }
      ],
      boats: [{ you: true, x: 400, y: 470, heading: 270, still: true, after: 'route', path: 'M400,470 C400,380 300,380 300,260 C300,140 400,140 400,50', dur: 6 }],
      caption: 'Merikartta – turvavesimerkki', afterCaption: 'Turvavesimerkin saa ohittaa kummalta puolelta tahansa'
    }
  });

  add({
    id: 'm22', cat: 'chart',
    q: 'Kartalla on pohjoisviitta ja sen eteläpuolella eteläviitta. Kuljet lännestä itään. Mitä reittiä voit käyttää?',
    options: ['Reitti A tai C', 'Vain reitti A', 'Vain reitti C', 'Reitti B'], answer: 0,
    explain: 'Pohjoisviitta kierretään pohjoispuolelta ja eteläviitta eteläpuolelta. Kun ne ovat näin vastakkain, vaara on viittojen välissä: reitti B kulkee suoraan sen läpi. Reitti A pohjoisviitan pohjoispuolelta ja reitti C eteläviitan eteläpuolelta ovat molemmat turvallisia.',
    rule: 'IALA A -kardinaalimerkit',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 400, y: 170, kind: 'N' }, { x: 400, y: 350, kind: 'S' }],
      routes: [
        { label: 'A', path: 'M80,260 Q250,110 400,110 Q550,110 740,260', lx: 600, ly: 140 },
        { label: 'B', path: 'M80,260 L740,260', lx: 600, ly: 240 },
        { label: 'C', path: 'M80,260 Q250,410 400,410 Q550,410 740,260', lx: 600, ly: 400 }
      ],
      boats: [{ you: true, x: 80, y: 260, heading: 0, still: true, after: 'route', path: 'M80,260 Q250,110 400,110 Q550,110 740,260', dur: 6 }],
      caption: 'Merikartta – pohjois- ja eteläviitta', afterCaption: 'Vaara on viittojen välissä – kierrä pohjoisesta (A) tai etelästä (C)'
    }
  });

  add({
    id: 'm23', cat: 'chart',
    q: 'Lähdet satamasta merelle. Kartan nuoli näyttää väylän nimellissuunnan. Edessä on vihreä viitta. Mikä reitti on oikea?',
    options: ['Reitti A', 'Reitti B', 'Kumpi tahansa', 'Käännyn takaisin satamaan'], answer: 0,
    explain: 'Väylän nimellissuunta kulkee kohti satamaa, joten merelle ajat sitä vastaan. Silloin puolet vaihtuvat: vihreä viitta jätetään vasemmalle. Pohjoiseen ajettaessa vasen puoli on lännessä – eli ajat viitan itäpuolelta (reitti A). Reitti B jättäisi vihreän oikealle kuten väylän suuntaan ajettaessa.',
    rule: 'IALA A -lateraalimerkit',
    scene: {
      chart: true, compass: true,
      land: ['0,500 800,500 800,440 520,450 400,420 280,450 0,440'],
      notes: [{ x: 400, y: 480, text: 'Satama', anchor: 'middle' }, { x: 400, y: 30, text: 'Meri', anchor: 'middle' }],
      fairway: { x1: 560, y1: 60, x2: 560, y2: 400, lx: 575, ly: 80, color: 'rgba(29,53,87,0.5)' },
      marks: [{ x: 400, y: 240, kind: 'green' }],
      routes: [
        { label: 'A', path: 'M400,415 C400,330 470,310 470,240 C470,170 400,150 400,40', lx: 500, ly: 300 },
        { label: 'B', path: 'M400,415 C400,330 330,310 330,240 C330,170 400,150 400,40', lx: 300, ly: 300 }
      ],
      boats: [{ you: true, x: 400, y: 415, heading: 270, still: true, after: 'route', path: 'M400,415 C400,330 470,310 470,240 C470,170 400,150 400,40', dur: 6 }],
      caption: 'Merikartta – satamasta merelle', afterCaption: 'Väylän suuntaa vastaan vihreä jää vasemmalle: reitti A'
    }
  });

  add({
    id: 'm24', cat: 'chart',
    q: 'Kartalla on länsiviitta. Kuljet pohjoisesta etelään. Mikä reitti on turvallinen?',
    options: ROUTE_OPTS, answer: 0,
    explain: 'Länsiviitta (kartiot kärjet vastakkain) kierretään länsipuolelta: turvallinen vesi on viitan länsipuolella ja vaara sen itäpuolella. Reitti B kulkee suoraan viitan kohdalta ja reitti C sen itäpuolelta eli vaaran yli. Vain reitti A on turvallinen.',
    rule: 'IALA A -kardinaalimerkit',
    scene: {
      chart: true, compass: true,
      marks: [{ x: 400, y: 260, kind: 'W' }],
      routes: [
        { label: 'A', path: 'M400,40 C400,130 300,130 300,260 C300,390 400,390 400,470', lx: 270, ly: 260 },
        { label: 'B', path: 'M400,40 L400,470', lx: 430, ly: 130 },
        { label: 'C', path: 'M400,40 C400,130 500,130 500,260 C500,390 400,390 400,470', lx: 530, ly: 260 }
      ],
      boats: [{ you: true, x: 400, y: 40, heading: 90, still: true, after: 'route', path: 'M400,40 C400,130 300,130 300,260 C300,390 400,390 400,470', dur: 6 }],
      caption: 'Merikartta – länsiviitta', afterCaption: 'Länsiviitta kierretään länsipuolelta: reitti A'
    }
  });

  /* ============================================================ */
  /*  D. Vesiliikennemerkit                                        */
  /* ============================================================ */

  /* Only the common signs shown in Veneilyn aapinen (suomiveneilee.fi). where: shore | pier | bridge */
  const sign = (id, spec, q, options, explain, rule, cap, where) => add({
    id, cat: 'signs', q, options, answer: 0, explain, rule: rule || 'Vesiliikennemerkit',
    scene: { type: 'sign', sign: spec, where: where || 'shore', caption: cap || 'Merkki rannalla väylän varrella' }
  });

  sign('s1', { kind: 'limit', symbol: 'speed', value: '9' },
    'Rannalla on tämä merkki. Mitä se tarkoittaa?',
    ['Suurin sallittu nopeus on 9 km/h', 'Suurin sallittu nopeus on 9 solmua', 'Pienin sallittu nopeus on 9 km/h', 'Väylän kulkusyvyys on 9 metriä'],
    'Nopeusrajoitus on rajoitusmerkki: valkoinen pohja, punainen reunus eikä vinoviivaa. Luku ilmoittaa suurimman sallitun nopeuden kilometreinä tunnissa – ei solmuina. Rajoitus koskee kaikkia vesikulkuneuvoja merkin tarkoittamalla alueella tai väylänosalla. Apukilpi merkin alla voi kertoa matkan tai suunnan, jota rajoitus koskee.',
    'Vesiliikennemerkit – rajoitusmerkit');

  sign('s2', { kind: 'ban', symbol: 'wave' },
    'Mitä tämä merkki tarkoittaa?',
    ['Aallokon aiheuttaminen on kielletty', 'Uiminen on kielletty', 'Varoitus kovasta merenkäynnistä', 'Voimakas virtaus'],
    'Aallokon aiheuttamisen kielto on kieltomerkki: punainen reunus ja punainen vinoviiva. Aja niin hitaasti, ettei veneesi peräaalto häiritse tai vahingoita muita – laitureissa olevia veneitä, uimareita tai rantoja. Suurin peräaalto syntyy usein juuri ennen liukuun nousua, joten pelkkä nopeusrajoituksen noudattaminen ei aina riitä.',
    'Vesiliikennemerkit – kieltomerkit');

  sign('s3', { kind: 'ban', symbol: 'anchor' },
    'Mitä tämä merkki tarkoittaa?',
    ['Ankkurin käyttö on kielletty', 'Ankkuripaikka', 'Kiinnittyminen on kielletty', 'Satama-alue alkaa'],
    'Ankkurin käyttökielto on kieltomerkki. Alueella on tyypillisesti pohjassa kaapeli tai putki, jonka ankkuri voisi vaurioittaa. Kielto koskee myös ankkurin laahaamista. Kaapeli- ja putkialueet on merkitty myös merikarttaan, ja rannalla voi olla keltainen kaapelitaulu.',
    'Vesiliikennemerkit – kieltomerkit');

  sign('s4', { kind: 'ban', symbol: 'bollard' },
    'Laiturilla on tämä merkki. Mitä se tarkoittaa?',
    ['Kiinnittyminen laituriin on kielletty', 'Ankkurin käyttö on kielletty', 'Laituri on varattu vain yöpymiseen', 'Vierasveneiden kiinnittymispaikka'],
    'Kiinnittymiskielto on kieltomerkki, jonka kuviona on pollari ja köysi. Vesikulkuneuvoa ei saa kiinnittää rantaan tai laituriin merkin tarkoittamalla alueella. Merkki on aina rannassa tai laiturissa – esimerkiksi laivalaitureilla, lossirannoissa ja sulkujen odotuspaikoilla. Ankkurin käyttökielto on eri merkki.',
    'Vesiliikennemerkit – kieltomerkit', 'Merkki laiturilla', 'pier');

  sign('s5', { kind: 'ban', symbol: 'overtake' },
    'Kapeikon suulla on tämä merkki. Mitä se tarkoittaa?',
    ['Ohittaminen on kielletty', 'Kohtaaminen on kielletty', 'Yksisuuntainen väylä', 'Kaksisuuntainen liikenne alkaa'],
    'Ohittamiskielto on kieltomerkki, jonka kuviona on kaksi samaan suuntaan osoittavaa nuolta. Merkin jälkeen et saa ohittaa edelläsi kulkevaa alusta – tyypillisesti kanavassa, kapeassa salmessa tai sillan alla. Kielto päättyy, kun kapeikko loppuu tai toinen merkki sen kumoaa.',
    'Vesiliikennemerkit – kieltomerkit', 'Merkki kapeikon suulla');

  sign('s6', { kind: 'ban', symbol: 'meet' },
    'Kapeikon suulla on tämä merkki. Mitä se tarkoittaa?',
    ['Kohtaaminen on kielletty', 'Ohittaminen on kielletty', 'Kaksisuuntainen liikenne', 'Pakollinen ajosuunta'],
    'Kohtaamiskielto on kieltomerkki, jonka kuviona on vastakkaisiin suuntiin osoittavat nuolet. Kapeikossa saa olla vain yhteen suuntaan liikennettä kerrallaan: jos vastaantulija on jo kapeikossa, odota ennen merkkiä, kunnes se on tullut ulos. Tarvittaessa sovi kohtaamisesta VHF:llä.',
    'Vesiliikennemerkit – kieltomerkit', 'Merkki kapeikon suulla');

  sign('s7', { kind: 'limit', symbol: 'height', value: '4,5' },
    'Sillan luona on tämä merkki. Mitä se tarkoittaa?',
    ['Rajoitettu alikulkukorkeus 4,5 metriä', 'Rajoitettu kulkusyvyys 4,5 metriä', 'Rajoitettu kulkuleveys 4,5 metriä', 'Nopeusrajoitus 4,5 km/h'],
    'Rajoitettu alikulkukorkeus on rajoitusmerkki (punainen reunus, ei vinoviivaa). Luku on metreinä, ja kolmio merkin yläreunassa osoittaa alas kohti lukua. Vertaa lukua veneesi korkeuteen vedenpinnasta – muista masto, antennit ja tutka – ja huomioi vedenkorkeuden vaihtelu.',
    'Vesiliikennemerkit – rajoitusmerkit', 'Merkki sillan luona', 'bridge');

  sign('s8', { kind: 'limit', symbol: 'depth', value: '2,4' },
    'Väylän varressa on tämä merkki. Mitä se tarkoittaa?',
    ['Rajoitettu kulkusyvyys 2,4 metriä', 'Rajoitettu alikulkukorkeus 2,4 metriä', 'Rajoitettu kulkuleveys 2,4 metriä', 'Nopeusrajoitus 2,4 km/h'],
    'Rajoitettu kulkusyvyys on rajoitusmerkki: luku on merkin yläosassa ja kolmio alareunassa osoittaa ylös pohjasta kohti lukua. Luku on metreinä. Vertaa sitä veneesi syväykseen ja muista, että vedenkorkeus vaihtelee – alhaisella vedellä varaa jää vähemmän.',
    'Vesiliikennemerkit – rajoitusmerkit');

  sign('s9', { kind: 'board', text: 'KAAPELI' },
    'Rannalla on tämä keltainen taulu. Mitä se tarkoittaa?',
    ['Vedenalainen kaapeli – älä ankkuroi taulun kohdalle', 'Ilmajohto – tarkista maston korkeus', 'Kaapelilossi risteää väylän', 'Sähköpiste vierasvenesatamassa'],
    'Kaapeli- ja johtotaulu on keltainen taulu, jossa lukee KAAPELI tai JOHTO. Se osoittaa kohdan, jossa pohjassa kulkee kaapeli tai putki. Usein taulut ovat molemmilla rannoilla, ja niiden välinen linja on kaapelin linja: älä ankkuroi tai laahaa pohjaa sen lähellä. Rinnalla on usein ankkurin käyttökielto.',
    'Vesiliikennemerkit – kaapeli- ja johtotaulu');

  sign('s10', { kind: 'limit', symbol: 'stop' },
    'Sulun edellä on tämä merkki. Mitä se tarkoittaa?',
    ['Pysähdy tähän. Jatka, kun este on poistunut tai saat luvan', 'Varo – yleinen vaara edessä', 'Anna äänimerkki ennen kuin jatkat', 'Väylä on suljettu – käänny takaisin'],
    'Pysähtymismerkki on vaakasuora musta palkki punaisessa kehyksessä. Alus pysäytetään merkin kohdalle esimerkiksi sulun tai avattavan sillan edessä, ja matkaa jatketaan vasta, kun este on poistunut tai kulku sallitaan valo-opasteella tai merkillä. Vertaa: pystysuora palkki on yleinen varoitusmerkki ja musta ympyrä tarkoittaa, että on annettava äänimerkki.',
    'Vesiliikennemerkit – käskymerkit', 'Merkki sulun edellä');

  global.QUESTIONS = Q;
})(window);
