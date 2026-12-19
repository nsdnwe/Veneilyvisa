/* Veneilyvisa – driving simulation (Ajosimulaatio).
 *
 * The own boat holds its course up the screen while the world scrolls down.
 * Each situation brings a mark (official chart symbol), a waterway sign on the
 * shore or another vessel ahead. When it comes close the picture freezes and the
 * learner chooses: left / straight / right / stop. The chosen manoeuvre is then
 * animated with its consequence (clean pass, grounding on the wrong side of a
 * mark, or a collision) before the explanation is shown.
 *
 * Screen coordinates: 800 x 500, own boat at y = 400. Headings in screen
 * degrees (0 = east, 90 = down/south, 270 = up/north).
 */
(function (global) {
  'use strict';

  const W = 800, H = 500;
  const LANE = { left: 250, center: 400, right: 550 };
  const BOAT_Y = 400, DECIDE_Y = 175, SPEED = 110, MANEUVER_TIME = 3;
  const BOAT_HEIGHT = '2,8', BOAT_DRAUGHT = '1,2'; /* own boat: height above waterline and draught, shown in the picture at all times */
  const ACTION_NAME = { left: 'Vasemmalle', straight: 'Suoraan', right: 'Oikealle', stop: 'Pysähdy' };

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ------------------------------------------------------------ */
  /*  Situation bank                                                */
  /* ------------------------------------------------------------ */

  /* where: 'both' = water and chart simulation, 'water' = only on the water, 'chart' = only on the chart.
   * The chart simulation holds only things that appear on a nautical chart: marks, fairway
   * direction, shores and bridges – no vessels, no shore signs. */
  const EVENTS = [];
  const ev = o => EVENTS.push(Object.assign({ where: 'water' }, o));
  const MARK_PROMPT = 'Edessäsi on viitta. Miten jatkat?';

  /* marks – danger: the side of the mark where you run aground if you pass there */
  ev({ id: 'a1', night: true, nightExplain: 'Punainen heijastin = punainen lateraaliviitta. Väylän suuntaan kuljettaessa se jätetään vasemmalle: väistät oikealle.', where: 'both', prompt: MARK_PROMPT, hint: 'Väylän suunta: sama kuin kulkusuuntasi', fairway: 'along',
    objects: [{ type: 'mark', kind: 'red', x: 400, y: -120, danger: 'left' }], correct: ['right'],
    explain: 'Punainen lateraaliviitta jätetään väylän suuntaan kuljettaessa vasemmalle: väistät oikealle, jolloin viitta jää vasemmalle puolellesi. Vasemmalta kiertäen olisit joutunut väylän ulkopuolelle.', rule: 'IALA A -lateraalimerkit' });
  ev({ id: 'a2', night: true, nightExplain: 'Vihreä heijastin = vihreä lateraaliviitta. Väylän suuntaan kuljettaessa se jätetään oikealle: väistät vasemmalle.', where: 'both', prompt: MARK_PROMPT, hint: 'Väylän suunta: sama kuin kulkusuuntasi', fairway: 'along',
    objects: [{ type: 'mark', kind: 'green', x: 400, y: -120, danger: 'right' }], correct: ['left'],
    explain: 'Vihreä lateraaliviitta jätetään väylän suuntaan kuljettaessa oikealle: väistät vasemmalle, jolloin viitta jää oikealle puolellesi.', rule: 'IALA A -lateraalimerkit' });
  ev({ id: 'a3', night: true, nightExplain: 'Punainen heijastin = punainen lateraaliviitta. Kuljet väylän suuntaa vastaan, joten se jätetään oikealle: väistät vasemmalle.', where: 'both', prompt: MARK_PROMPT, hint: 'Väylän suunta: kulkusuuntaasi vastaan', fairway: 'against',
    objects: [{ type: 'mark', kind: 'red', x: 400, y: -120, danger: 'right' }], correct: ['left'],
    explain: 'Kuljet väylän nimellissuuntaa vastaan, joten puolet vaihtuvat: punainen viitta jätetään oikealle. Väistät siis vasemmalle.', rule: 'IALA A -lateraalimerkit' });
  ev({ id: 'a4', night: true, nightExplain: 'Vihreä heijastin = vihreä lateraaliviitta. Väylän suuntaa vastaan se jätetään vasemmalle: väistät oikealle.', where: 'both', prompt: MARK_PROMPT, hint: 'Väylän suunta: kulkusuuntaasi vastaan', fairway: 'against',
    objects: [{ type: 'mark', kind: 'green', x: 400, y: -120, danger: 'left' }], correct: ['right'],
    explain: 'Väylän suuntaa vastaan kuljettaessa vihreä viitta jätetään vasemmalle. Väistät siis oikealle.', rule: 'IALA A -lateraalimerkit' });
  ev({ id: 'a5', night: true, nightExplain: 'Heijastimet keltainen–sininen–keltainen = länsiviitta (sininen vastaa mustaa). Se kierretään länsipuolelta – kompassin mukaan ajat pohjoiseen, joten länsi on vasemmalla.', where: 'both', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'W', x: 400, y: -120, danger: 'right' }], correct: ['left'],
    explain: 'Keltainen–musta–keltainen (kartalla kartiot kärjet vastakkain) = länsiviitta. Se kierretään länsipuolelta – kompassi näyttää, että ajat pohjoiseen, joten länsi on vasemmalla. Itäpuolella on vaara.', rule: 'IALA A -kardinaalimerkit' });
  ev({ id: 'a6', night: true, nightExplain: 'Heijastimet sininen–keltainen–sininen = itäviitta. Se kierretään itäpuolelta – ajat pohjoiseen, joten itä on oikealla.', where: 'both', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'E', x: 400, y: -120, danger: 'left' }], correct: ['right'],
    explain: 'Musta–keltainen–musta (kartalla kartiot kannat vastakkain) = itäviitta. Se kierretään itäpuolelta – kompassi näyttää, että ajat pohjoiseen, joten itä on oikealla. Länsipuolella on vaara.', rule: 'IALA A -kardinaalimerkit' });
  ev({ id: 'a7', where: 'both', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'danger', x: 400, y: -120, hit: 26, collideText: 'Ajoit karimerkin päälle – vaara on juuri merkin kohdalla' }], correct: ['left', 'right'],
    explain: 'Musta viitta punaisin vöin (kartalla kaksi palloa) = karimerkki. Vaara on merkin kohdalla ja sen ympärillä on kulkukelpoista vettä, joten kierrät sen kummalta puolelta tahansa riittävän kaukaa – et koskaan suoraan yli.', rule: 'IALA A -karimerkki' });
  ev({ id: 'a8', where: 'both', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'safe', x: 400, y: -120, hit: 26, collideText: 'Ajoit viitan päälle' }], correct: ['left', 'right'],
    explain: 'Puna-valkoiset pystyraidat (kartalla rengas) = turvavesimerkki. Sen ympärillä on joka puolella turvallista vettä, joten voit ohittaa sen kummalta puolelta tahansa. Pysähtyä ei tarvitse.', rule: 'IALA A -turvavesimerkki' });

  /* vessels */
  ev({ id: 'a9', night: true, nightExplain: 'Näet punaisen ja vihreän sivuvalon sekä valkoisen mastovalon niiden yläpuolella: konealus tulee suoraan vastaan. Molemmat kääntyvät oikealle.', prompt: 'Olet moottorivene. Edessä on toinen vene. Miten toimit?', triggerY: 110,
    objects: [{ type: 'vessel', kind: 'power', x: 400, y: -160, heading: 90, vy: 100, react: 'headOn', hit: 46, collideText: 'Törmäys vastaan tulevaan veneeseen' }], correct: ['right'],
    explain: 'Kohtaamistilanteessa molemmat konealukset kääntyvät oikealle ja sivuuttavat toisensa vasen kylki vasenta kylkeä vasten.', rule: 'Sääntö 14' });
  ev({ id: 'a10', night: true, nightExplain: 'Näet oikealla punaisen sivuvalon ja mastovalon: konealus risteää oikealtasi, ja sinä väistät – käänny oikealle sen perän taakse tai pysähdy. Punainen valo = väistä.', prompt: 'Olet moottorivene. Toinen vene lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'power', x: 930, y: -60, heading: 180, vx: -120, hit: 46, collideText: 'Törmäys – oikealta tuleva oli etuajo-oikeutettu' }], correct: ['right', 'stop'],
    explain: 'Oikealta tuleva konealus on kurssinsa pitävä, sinä väistät: käänny oikealle sen perän taakse tai hidasta ja pysähdy. Älä aja sen keulan editse.', rule: 'Sääntö 15' });
  ev({ id: 'a11', night: true, nightExplain: 'Näet vasemmalla vihreän sivuvalon ja mastovalon: konealus risteää vasemmaltasi ja näkee sinun punaisen valosi. Se väistää, sinä pidät kurssisi ja nopeutesi.', prompt: 'Olet moottorivene. Toinen vene lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'power', x: -130, y: -60, heading: 0, vx: 120, react: 'giveWay', hit: 46, collideText: 'Törmäys' }], correct: ['straight'],
    explain: 'Vasemmalta tuleva konealus näkee sinut oikealla puolellaan ja väistää. Sinä pidät kurssisi ja nopeutesi, mutta seuraat, että se todella väistää.', rule: 'Säännöt 15 ja 17' });
  ev({ id: 'a12', night: true, nightExplain: 'Näet vihreän sivuvalon ilman mastovaloa: purjehtiva purjevene. Konealus väistää purjealusta – pysähdy ja päästä se editsesi.', prompt: 'Olet moottorivene. Toinen alus lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'sail', sail: 'starboard', x: -130, y: -60, heading: 0, vx: 110, hit: 46, collideText: 'Törmäys purjeveneeseen – konealus väistää purjealusta' }], correct: ['stop'],
    explain: 'Purjeet ylhäällä: purjehtiva purjevene. Konealus väistää purjealusta riippumatta siitä, kummalta puolelta se tulee. Hidasta tai pysähdy ja päästä purjevene editsesi – älä aja sen keulan editse.', rule: 'Sääntö 18' });
  ev({ id: 'a23', night: true, nightExplain: 'Näet punaisen sivuvalon ilman mastovaloa: purjehtiva purjevene tulee oikealta. Väistä oikealle sen perän taakse tai pysähdy.', prompt: 'Olet moottorivene. Toinen alus lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'sail', sail: 'port', x: 930, y: -60, heading: 180, vx: -110, hit: 46, collideText: 'Törmäys purjeveneeseen – konealus väistää purjealusta' }], correct: ['right', 'stop'],
    explain: 'Purjehtiva purjevene tulee oikealta: väistät sitä sekä konealuksena että oikealta tulevana. Käänny oikealle sen perän taakse tai hidasta ja pysähdy.', rule: 'Säännöt 15 ja 18' });
  ev({ id: 'a24', night: true, nightExplain: 'Vihreän sivuvalon lisäksi näkyy valkoinen mastovalo: vene kulkee moottorilla ja on konealus. Vasemmalta tuleva konealus väistää – pidä kurssisi ja nopeutesi.', prompt: 'Olet moottorivene. Toinen alus lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', nightLights: [['r', 0, -9], ['g', 0, 9], ['w', 12, 0], ['w', -34, 0]], kind: 'sail', x: -130, y: -60, heading: 0, vx: 120, react: 'giveWay', hit: 46, collideText: 'Törmäys' }], correct: ['straight'],
    explain: 'Purjevene, jonka purjeet ovat alhaalla, kulkee moottorilla ja on sääntöjen mukaan konealus. Vasemmalta tuleva konealus väistää sinua, joten pidät kurssisi ja nopeutesi – ja seuraat, että se todella väistää. (Jos purjeet olisivat ylhäällä ja moottori kävisi, veneen tulisi näyttää kartiota kärki alaspäin.)', rule: 'Säännöt 3, 15 ja 25 e' });
  ev({ id: 'a25', night: true, nightExplain: 'Punaisen sivuvalon lisäksi näkyy valkoinen mastovalo: moottorilla kulkeva purjevene on konealus ja tulee oikealta – sinä väistät oikealle tai pysähdyt.', prompt: 'Olet moottorivene. Toinen alus lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', nightLights: [['r', 0, -9], ['g', 0, 9], ['w', 12, 0], ['w', -34, 0]], kind: 'sail', x: 930, y: -60, heading: 180, vx: -120, hit: 46, collideText: 'Törmäys – oikealta tuleva konealus oli etuajo-oikeutettu' }], correct: ['right', 'stop'],
    explain: 'Purjeet alhaalla kulkeva purjevene kulkee moottorilla eli on konealus. Se tulee oikealta, joten sinä väistät: käänny oikealle sen perän taakse tai hidasta ja pysähdy.', rule: 'Säännöt 3, 15 ja 25 e' });
  ev({ id: 'a13', night: true, nightExplain: 'Näet edessä vain valkoisen perävalon: kuljet samaan suuntaan ja olet ohittamassa. Ohittava väistää – ohita riittävän kaukaa kummalta puolelta tahansa.', prompt: 'Edelläsi kulkee hitaampi vene samaan suuntaan. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'power', x: 400, y: -40, heading: 270, vy: -55, hit: 46, collideText: 'Törmäsit edellä kulkevan perään' }], correct: ['left', 'right'],
    explain: 'Ohittava väistää aina ja saa valita puolen. Ohita riittävän kaukaa kummalta puolelta tahansa ja vältä haitallista aallokkoa; ohitettava pitää kurssinsa.', rule: 'Sääntö 13' });
  ev({ id: 'a28', night: true, nightPrompt: 'Edessä näkyy valo. Miten toimit?', nightExplain: 'Näet edessä vain valkoisen perävalon ilman mastovaloa: edelläsi kulkee purjevene samaan suuntaan ja olet ohittamassa. Ohittava väistää aina, myös purjevenettä ohittaessaan – ohita riittävän kaukaa kummalta puolelta tahansa.', prompt: 'Edelläsi kulkee hitaampi alus samaan suuntaan. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'sail', sail: 'starboard', x: 400, y: -40, heading: 270, vy: -50, nightLights: [['w', -34, 0]], hit: 46, collideText: 'Törmäsit edellä purjehtivan perään' }], correct: ['left', 'right'],
    explain: 'Purjeet ylhäällä kulkeva purjevene on edelläsi samaan suuntaan, ja sinä olet ohittamassa. Ohittava väistää aina – myös silloin, kun ohitettava on purjevene. Ohita riittävän kaukaa kummalta puolelta tahansa ja vältä aallokkoa; purjevene pitää kurssinsa.', rule: 'Säännöt 13 ja 18' });
  ev({ id: 'a14', night: true, nightPrompt: 'Edessä näkyy valo. Miten toimit?', nightExplain: 'Yksi valkoinen ympäri näkyvä valo, joka ei liiku: ankkurissa oleva alus. Kierrä se riittävän kaukaa kummalta puolelta tahansa.', prompt: 'Edessä on vene ja sen päivämerkki. Miten toimit?',
    objects: [{ type: 'vessel', nightLights: [['w', 0, 0]], kind: 'power', x: 400, y: -130, heading: 300, badge: 'anchor', hit: 46, collideText: 'Törmäsit ankkurissa olevaan veneeseen' }], correct: ['left', 'right'],
    explain: 'Yksi musta pallo on ankkurissa olevan aluksen päivämerkki. Kierrä se kummalta puolelta tahansa riittävän kaukaa – ankkuriketju voi ulottua kauas keulan edelle.', rule: 'Sääntö 30' });
  ev({ id: 'a15', night: true, nightPrompt: 'Toinen alus lähestyy. Miten toimit?', nightExplain: 'Punainen valo valkoisen yläpuolella sekä sivuvalot: kalastusta harjoittava alus. Sekä kone- että purjealus väistävät sitä – pysähdy ja päästä se editsesi.', prompt: 'Toinen alus lähestyy ja näyttää päivämerkkiä. Miten toimit?',
    objects: [{ type: 'vessel', nightLights: [['r', 10, -50], ['w', 10, -20], ['r', 0, -13], ['g', 0, 13], ['w', -40, 0]], kind: 'fish', x: -170, y: -60, heading: 0, vx: 90, badge: 'fishing', hit: 56, collideText: 'Törmäys kalastusalukseen' }], correct: ['stop'],
    explain: 'Kalastusta harjoittavaa alusta väistävät sekä kone- että purjealukset, vaikka se tulisi vasemmalta. Hidasta tai pysähdy ja päästä se editsesi – varo myös pyydyksiä sen perässä.', rule: 'Sääntö 18' });
  ev({ id: 'a16', night: true, nightExplain: 'Kaksi mastovaloa ja sivuvalot kapeassa väylässä: iso alus tulee vastaan eikä voi väistää. Siirry ajoissa väylän oikeaan reunaan.', prompt: 'Kapea väylä. Edessä näkyy iso alus, joka voi kulkea vain väylässä. Miten toimit?', land: 'channel', triggerY: 40,
    objects: [{ type: 'vessel', kind: 'ship', x: 380, y: -330, heading: 90, vy: 70, hit: 62, collideText: 'Törmäys rahtialukseen – se ei voi väistää' }], correct: ['right'],
    explain: 'Kapeassa väylässä kuljetaan oikeaa reunaa, eikä pienvene saa estää alusta, joka voi kulkea vain väylässä. Siirry ajoissa väylän oikeaan reunaan.', rule: 'Sääntö 9' });

  /* signs on the shore */
  ev({ id: 'a17', prompt: 'Rannalla on merkki. Miten jatkat?', land: 'right',
    objects: [{ type: 'sign', spec: { kind: 'limit', symbol: 'stop' }, x: 700, y: -110 }], correct: ['stop'],
    explain: 'Vaakasuora palkki punaisessa kehyksessä on pysähtymismerkki: pysähdy merkin kohdalle ja jatka vasta, kun este on poistunut tai saat luvan.', rule: 'Vesiliikennemerkit' });
  ev({ id: 'a20', prompt: 'Kapeikon suulla on merkki ja kapeikossa näkyy vene. Miten toimit?', land: 'narrows',
    objects: [{ type: 'sign', spec: { kind: 'ban', symbol: 'meet' }, x: 560, y: -110 }, { type: 'vessel', kind: 'power', x: 330, y: -430, heading: 90, vy: 60 }],
    onPass: { obj: 1, unless: ['stop'], text: 'Kohtasit aluksen kapeikossa – kohtaaminen oli kielletty' }, correct: ['stop'],
    explain: 'Kohtaamiskielto: kapeikossa saa olla liikennettä vain yhteen suuntaan kerrallaan. Pysähdy ennen merkkiä ja odota, kunnes vastaantulija on tullut ulos kapeikosta.', rule: 'Vesiliikennemerkit' });
  ev({ id: 'a21', prompt: 'Edessä on silta ja rannalla merkki. Miten jatkat?', land: 'right',
    objects: [{ type: 'sign', spec: { kind: 'limit', symbol: 'height', value: '2,0' }, x: 700, y: -110 }, { type: 'bridge', y: -330 }],
    onPass: { obj: 1, unless: ['stop'], text: 'Törmäsit siltaan – alikulkukorkeus 2,0 m ei riittänyt 2,8 m korkealle veneelle' }, correct: ['stop'],
    explain: 'Rajoitettu alikulkukorkeus 2,0 m on pienempi kuin veneesi korkeus 2,8 m. Pysähdy ennen siltaa – ainoa vaihtoehto on kääntyä takaisin tai laskea masto ja antennit.', rule: 'Vesiliikennemerkit' });
  ev({ id: 'a22', prompt: 'Rannalla on merkki ja edelläsi kulkee hitaampi vene. Miten toimit?', land: 'right', followSpeed: 55,
    objects: [{ type: 'sign', spec: { kind: 'ban', symbol: 'overtake' }, x: 700, y: -110 }, { type: 'vessel', kind: 'power', x: 400, y: -40, heading: 270, vy: -55, hit: 46, collideText: 'Törmäsit edellä kulkevan perään' }], correct: ['straight'],
    explain: 'Ohittamiskielto: hidasta ja pysy edellä kulkevan perässä, kunnes kielto päättyy. Ohittaminen kummaltakaan puolelta ei ole sallittua.', rule: 'Vesiliikennemerkit' });

  /* cardinal marks met while heading east: the compass shows the course, the colour pattern tells the side */
  ev({ id: 'c1', night: true, nightExplain: 'Heijastimet sininen ylhäällä ja keltainen alhaalla = pohjoisviitta. Se kierretään pohjoispuolelta, ja itään ajettaessa pohjoinen on vasemmalla – väistät vasemmalle.', where: 'both', heading: 'E', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'N', x: 400, y: -120, danger: 'right' }], correct: ['left'],
    explain: 'Musta yläosa ja keltainen alaosa (kartalla kaksi kartiota kärjet ylös) = pohjoisviitta. Se kierretään pohjoispuolelta, ja kun ajat itään, pohjoinen on vasemmalla puolellasi – väistät siis vasemmalle. Eteläpuolella on vaara.', rule: 'IALA A -kardinaalimerkit' });
  ev({ id: 'c2', night: true, nightExplain: 'Heijastimet keltainen ylhäällä ja sininen alhaalla = eteläviitta. Se kierretään eteläpuolelta, ja itään ajettaessa etelä on oikealla – väistät oikealle.', where: 'both', heading: 'E', prompt: MARK_PROMPT,
    objects: [{ type: 'mark', kind: 'S', x: 400, y: -120, danger: 'left' }], correct: ['right'],
    explain: 'Keltainen yläosa ja musta alaosa (kartalla kaksi kartiota kärjet alas) = eteläviitta. Se kierretään eteläpuolelta, ja itään ajettaessa etelä on oikealla puolellasi – väistät siis oikealle. Pohjoispuolella on vaara.', rule: 'IALA A -kardinaalimerkit' });

  /* chart-type situation: a charted bridge with the official height sign */
  ev({ id: 'c5', where: 'chart', prompt: 'Edessä on silta. Miten jatkat?',
    objects: [{ type: 'bridge', y: -300, sign: '2,0' }],
    onPass: { obj: 0, unless: ['stop'], text: 'Törmäsit siltaan – alikulkukorkeus 2,0 m ei riittänyt 2,8 m korkealle veneelle' }, correct: ['stop'],
    explain: 'Sillan merkki ilmoittaa rajoitetun alikulkukorkeuden 2,0 m. Veneesi on 2,8 m korkea, joten sillan alta ei pääse. Pysähdy ennen siltaa ja käänny takaisin tai laske masto ja antennit.', rule: 'Merikartan merkinnät' });


  /* draught: the boat panel shows a draught of 1,2 m, the sign allows 1,0 m */
  ev({ id: 'a26', where: 'water', prompt: 'Rannalla on merkki. Miten jatkat?', land: 'right',
    objects: [{ type: 'sign', spec: { kind: 'limit', symbol: 'depth', value: '1,0' }, x: 700, y: -110 }],
    onPass: { obj: 0, unless: ['stop'], text: 'Ajoit pohjaan – kulkusyvyys 1,0 m ei riitä veneesi 1,2 m syväykselle' }, correct: ['stop'],
    explain: 'Rajoitettu kulkusyvyys 1,0 m (luku ylhäällä, kolmio alareunassa) on pienempi kuin veneesi syväys 1,2 m. Väylällä ei ole tarpeeksi vettä – pysähdy ja käänny takaisin. Huomioi myös vedenkorkeuden vaihtelu.', rule: 'Vesiliikennemerkit' });
  ev({ id: 'c7', where: 'chart', prompt: 'Edessä on merkki. Miten jatkat?', land: 'right',
    objects: [{ type: 'sign', spec: { kind: 'limit', symbol: 'depth', value: '1,0' }, x: 700, y: -110 }],
    onPass: { obj: 0, unless: ['stop'], text: 'Ajoit pohjaan – kulkusyvyys 1,0 m ei riitä veneesi 1,2 m syväykselle' }, correct: ['stop'],
    explain: 'Rajoitettu kulkusyvyys 1,0 m on pienempi kuin veneesi syväys 1,2 m, joten väylä on sinulle liian matala. Pysähdy ja käänny takaisin.', rule: 'Vesiliikennemerkit' });


  /* night-only: vessels known by their lights alone */
  ev({ id: 'n1', night: true, prompt: 'Edessä on alus, joka näyttää päivämerkkiä. Miten toimit?', nightPrompt: 'Edessä näkyy valoja. Miten toimit?',
    nightExplain: 'Kaksi punaista ympäri näkyvää valoa päällekkäin eikä sivuvaloja: ohjailukyvytön alus, joka ei liiku. Kaikki väistävät sitä – kierrä riittävän kaukaa kummalta puolelta tahansa.',
    objects: [{ type: 'vessel', kind: 'power', x: 400, y: -130, heading: 300, badge: 'nuc', nightLights: [['r', 6, 0], ['r', -6, 0]], hit: 50, collideText: 'Törmäsit ohjailukyvyttömään alukseen' }], correct: ['left', 'right'],
    explain: 'Kaksi mustaa palloa päällekkäin: ohjailukyvytön alus, joka ei esimerkiksi konevian vuoksi pysty väistämään. Kaikki muut väistävät sitä – kierrä riittävän kaukaa kummalta puolelta tahansa.', rule: 'Sääntö 27 a' });
  ev({ id: 'n2', night: true, prompt: 'Edessä on alus, joka näyttää päivämerkkiä. Miten toimit?', nightPrompt: 'Edessä näkyy valoja. Miten toimit?',
    nightExplain: 'Punainen–valkoinen–punainen päällekkäin: ohjailukyvyltään rajoitettu alus, esimerkiksi ruoppaaja tai kaapelinlaskija. Se ei voi väistää, joten kierrät sen riittävän kaukaa kummalta puolelta tahansa.',
    objects: [{ type: 'vessel', kind: 'ship', x: 400, y: -150, heading: 330, badge: 'ram', nightLights: [['r', 10, 0], ['w', 0, 0], ['r', -10, 0]], hit: 62, collideText: 'Törmäsit työtä tekevään alukseen' }], correct: ['left', 'right'],
    explain: 'Pallo–kuvio–pallo päällekkäin: ohjailukyvyltään rajoitettu alus, esimerkiksi ruoppaaja, kaapelinlaskija tai sukellustyötä tekevä alus. Se ei voi väistää, joten kierrät sen riittävän kaukaa kummalta puolelta tahansa.', rule: 'Sääntö 27 b' });


  /* tug and tow crossing from the right: never pass between tug and tow – wait */
  ev({ id: 'n3', where: 'night', night: true, prompt: 'Toinen alus lähestyy. Miten toimit?',
    objects: [
      { type: 'vessel', kind: 'tug', x: 800, y: -60, heading: 180, vx: -120, hit: 46, collideText: 'Törmäsit hinaajaan',
        nightLights: [['w', 8, 0], ['w', -6, 0], ['r', 0, -11], ['g', 0, 11], ['w', -30, 0], ['y', -23, 0], ['r', -120, -14], ['g', -120, 14], ['w', -200, 0]] },
      { type: 'hit', x: 920, y: -60, vx: -120, hit: 44, collideText: 'Ajoit hinausköyteen hinaajan ja hinattavan välistä' },
      { type: 'hit', x: 1040, y: -60, vx: -120, hit: 48, collideText: 'Törmäsit hinattavaan' }
    ], correct: ['stop'],
    explain: 'Kaksi valkoista mastovaloa päällekkäin, sivuvalot ja perässä keltainen hinausvalo: hinaaja hinaa. Hinattava näkyy kauempana pelkkinä sivuvaloina ja perävalona, ja välissä kulkee hinausköysi veden pinnassa. Älä koskaan aja hinaajan ja hinattavan välistä – pysähdy ja odota, että koko hinaus on mennyt ohi.', rule: 'Sääntö 24' });
  /* pilot vessel from the left: pilot lights give no priority, it is a power-driven vessel that gives way */
  ev({ id: 'n4', where: 'night', night: true, prompt: 'Toinen alus lähestyy. Miten toimit?',
    objects: [{ type: 'vessel', kind: 'power', x: -130, y: -60, heading: 0, vx: 120, react: 'giveWay', hit: 46, collideText: 'Törmäys',
      nightLights: [['w', 12, -30], ['r', 12, -12], ['r', 0, -11], ['g', 0, 11], ['w', -34, 0]] }], correct: ['straight'],
    explain: 'Valkoinen valo punaisen yläpuolella sekä sivuvalot: luotsialus luotsaustehtävässä. Luotsialuksella ei ole väistämisetuoikeutta – se on vasemmalta tuleva konealus, joka väistää sinua. Pidä kurssisi ja nopeutesi ja seuraa, että se väistää. Kalastusaluksella värit ovat päinvastoin: punainen valkoisen yläpuolella.', rule: 'Säännöt 15 ja 29' });


  /* cable ferry (lossi) crossing the narrows on its cable: give way, never cross in front or between ferry and shore */
  ev({ id: 'a27', where: 'water', night: true, prompt: 'Kapeikossa on alus liikkeellä. Miten toimit?', nightPrompt: 'Kapeikossa näkyy valoja liikkeellä. Miten toimit?', land: 'channel',
    objects: [
      { type: 'vessel', kind: 'ferry', x: 270, y: -60, heading: 0, vx: 60, hit: 60, collideText: 'Törmäsit lossiin' },
      { type: 'cable', x: 0, y: -60, x1: 235, x2: 565 }
    ],
    onPass: { obj: 1, unless: ['stop'], text: 'Ajoit liikkuvan lossin vaijeriin' }, correct: ['stop'],
    explain: 'Kaksi mustaa palloa päällekkäin ja rannasta rantaan kulkeva lautta, jonka alla näkyy vaijeri: lossi. Se kulkee vaijerin varassa eikä voi väistää, joten muut väistävät lossia. Älä aja liikkuvan lossin editse äläkä lossin ja rannan välistä – vaijeri nousee lähelle pintaa. Pysähdy ja odota, kunnes lossi on rannassa.',
    nightExplain: 'Kolme punaista valoa tasasivuisen kolmion muodossa kärki ylöspäin, kapeikossa rannasta rantaan liikkuen: lossi. Se kulkee vaijerin varassa eikä voi väistää, joten muut väistävät lossia. Älä aja liikkuvan lossin editse äläkä sen ja rannan välistä – vaijeri on lähellä pintaa. Pysähdy ja odota, kunnes lossi on rannassa.',
    rule: 'Vesiliikennelaki – lossi' });

  /* ------------------------------------------------------------ */
  /*  Rendering helpers                                             */
  /* ------------------------------------------------------------ */

  const SVG_NS = 'http://www.w3.org/2000/svg';
  function el(markup) {
    const g = document.createElementNS(SVG_NS, 'g');
    g.innerHTML = markup;
    return g;
  }

  let CHART = false; /* set per run: chart-style colours */
  let NIGHT = false; /* set per run: night on the water – vessels as lights, spars as reflectors */
  const landFill = () => CHART ? '#f1e3ad' : (NIGHT ? '#1f2d1f' : '#cfd9a8');
  const landStroke = () => CHART ? '#b6975a' : (NIGHT ? '#34493a' : '#95a865');

  function shoreline(side, narrows) {
    /* long wavy polygon scrolling with the world; y from -1600 to 700 */
    const pts = [];
    for (let y = -1600; y <= 700; y += 40) {
      let edge;
      if (narrows) {
        const t = Math.max(0, 1 - Math.abs(y + 330) / 260); /* pinch around y = -330 */
        edge = side === 'right' ? 680 - 180 * t : 120 + 180 * t;
      } else {
        edge = side === 'right' ? 640 : 160;
      }
      edge += Math.sin(y / 90) * 14 + Math.cos(y / 37) * 6;
      pts.push(`${edge.toFixed(1)},${y}`);
    }
    const back = side === 'right' ? ['800,700', '800,-1600'] : ['0,700', '0,-1600'];
    return `<polygon points="${pts.join(' ')} ${back.join(' ')}" fill="${landFill()}" stroke="${landStroke()}" stroke-width="3" stroke-linejoin="round"/>`;
  }

  function channelLand() {
    const left = []; const right = [];
    for (let y = -1600; y <= 700; y += 40) {
      left.push(`${(235 + Math.sin(y / 80) * 10).toFixed(1)},${y}`);
      right.push(`${(565 + Math.cos(y / 70) * 10).toFixed(1)},${y}`);
    }
    return `<polygon points="${left.join(' ')} 0,700 0,-1600" fill="${landFill()}" stroke="${landStroke()}" stroke-width="3"/>` +
      `<polygon points="${right.join(' ')} 800,700 800,-1600" fill="${landFill()}" stroke="${landStroke()}" stroke-width="3"/>`;
  }

  function fairwayLine(dir) {
    const col = CHART ? "rgba(29,53,87,0.55)" : "rgba(255,255,255,0.75)", head = CHART ? "rgba(29,53,87,0.7)" : "rgba(255,255,255,0.85)";
    let s = `<line x1="400" y1="-1600" x2="400" y2="700" stroke="${col}" stroke-width="3" stroke-dasharray="14 10"/>`;
    for (let y = -1500; y <= 600; y += 300) {
      s += dir === 'along'
        ? `<path d="M400,${y - 14} L389,${y + 6} L411,${y + 6} Z" fill="${head}"/>`
        : `<path d="M400,${y + 14} L389,${y - 6} L411,${y - 6} Z" fill="${head}"/>`;
    }
    return s;
  }

  /* Finnish spar buoy (viitta) as seen on the water: a leaning stick with colour bands, no topmarks.
     Used in the water simulation; the chart simulation uses the official chart symbol instead. */
  function sparMarkup(kind) {
    const K = '#1b1b1f', Y = '#f6c90e', R = '#e63946', G = '#2a9d4a';
    const bands = { N: [K, Y], S: [Y, K], E: [K, Y, K], W: [Y, K, Y], red: [R], green: [G], special: [Y], danger: [K, R, K, R, K, R, K] }[kind] || [R];
    const h = 78, w = 13, bh = h / bands.length;
    if (NIGHT) {
      /* at night only the reflective tape shows in the searchlight: blue stands for black, yellow for yellow */
      const refl = { N: ['blue', 'yellow'], S: ['yellow', 'blue'], E: ['blue', 'yellow', 'blue'], W: ['yellow', 'blue', 'yellow'], red: ['red'], green: ['green'] }[kind] || ['red'];
      const col = { blue: '#3b82ff', yellow: '#ffe14a', red: '#ff3b3b', green: '#35e06a' };
      let s = `<ellipse cx="0" cy="2" rx="14" ry="5" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="2"/><g transform="rotate(-10)">`;
      s += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="#0d1626" stroke="#1a2540" stroke-width="1.5"/>`;
      refl.forEach((c, i) => { s += `<rect x="${-w / 2 - 1}" y="${-h + 8 + i * 16}" width="${w + 2}" height="11" fill="${col[c]}" filter="url(#glowS)"/>`; });
      return s + '</g>';
    }
    let s = `<ellipse cx="0" cy="2" rx="14" ry="5" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>`;
    s += `<g transform="rotate(-10)">`;
    if (kind === 'safe') {
      const n = 4, sw = w / n;
      for (let i = 0; i < n; i++) s += `<rect x="${-w / 2 + i * sw}" y="${-h}" width="${sw}" height="${h}" fill="${i % 2 ? '#ffffff' : R}"/>`;
    } else {
      bands.forEach((c, i) => { s += `<rect x="${-w / 2}" y="${-h + i * bh}" width="${w}" height="${bh}" fill="${c}"/>`; });
    }
    s += `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="none" stroke="#1d3557" stroke-width="1.5"/></g>`;
    return s;
  }

  /* Cable ferry (lossi): flat double-ended hull with ramps at both ends. */
  function ferryMarkup() {
    const hull = NIGHT ? '#1c2436' : '#9aa5b5', stroke = NIGHT ? '#2e3a55' : '#1d3557', deck = NIGHT ? '#2a3550' : '#c9d2dc';
    let s = `<path d="M-62,-14 L-50,-22 L50,-22 L62,-14 L62,14 L50,22 L-50,22 L-62,14 Z" fill="${hull}" stroke="${stroke}" stroke-width="2"/>`;
    s += `<rect x="-44" y="-16" width="88" height="32" fill="${deck}" stroke="${stroke}" stroke-width="1"/>`;
    s += `<rect x="-6" y="-26" width="12" height="52" fill="${NIGHT ? '#2e3a55' : '#6c757d'}"/>`; /* wheelhouse across the middle */
    /* at night and in poor visibility a cable ferry shows three red lights in an equilateral triangle, apex up;
       seen from above they are drawn as a small triangle on the wheelhouse */
    if (NIGHT) s += `<circle cx="0" cy="-14" r="4.5" fill="#ff2e3f" filter="url(#glowS)"/><circle cx="-11" cy="8" r="4.5" fill="#ff2e3f" filter="url(#glowS)"/><circle cx="11" cy="8" r="4.5" fill="#ff2e3f" filter="url(#glowS)"/>`;
    return s;
  }

  function objectMarkup(o) {
    switch (o.type) {
      case 'cable': return `<line x1="${o.x1}" y1="0" x2="${o.x2}" y2="0" stroke="${NIGHT ? 'rgba(255,255,255,0.22)' : 'rgba(20,30,50,0.5)'}" stroke-width="2" stroke-dasharray="4 5"/>`;
      case 'mark': return CHART ? `<g transform="scale(1.6)">${Scenes.chartMark({ x: 0, y: 0, kind: o.kind }, false)}</g>` : sparMarkup(o.kind);
      case 'vessel': {
        if (o.kind === 'ferry') return `<g transform="rotate(${o.heading})">${ferryMarkup()}</g>` + (NIGHT ? '' : Scenes.badgeMarkup({ kind: 'ferry', x: 170, y: -40 }, { x: 0, y: 0, kind: 'ferry' }));
        const sc = o.kind === 'ship' ? 1 : 1.2;
        const body = Scenes.boatBody({ kind: o.kind, sail: o.sail }, NIGHT);
        /* at night a vessel is known by its lights, by day by its shape and day signal */
        const extra = NIGHT ? Scenes.boatLights({ kind: o.kind, sail: o.sail, lights: o.nightLights }) : '';
        let s = `<g transform="rotate(${o.heading}) scale(${sc})">${body}${extra}</g>`;
        if (o.badge && !NIGHT) s += Scenes.badgeMarkup({ kind: o.badge, x: o.kind === 'ship' ? 170 : 120, y: o.kind === 'ship' ? -100 : -80 }, { x: 0, y: 0, kind: o.kind });
        return s;
      }
      case 'sign': return `<line x1="0" y1="0" x2="-30" y2="0" stroke="#1d3557" stroke-width="2"/><circle cx="-30" cy="0" r="4" fill="#1d3557"/>` + Scenes.signMarkup(o.spec, 0, 0, 72);
      case 'bridge': return `<rect x="0" y="-18" width="800" height="36" fill="#6c757d" stroke="#495057" stroke-width="2"/><rect x="0" y="-26" width="800" height="8" fill="#adb5bd"/><rect x="0" y="18" width="800" height="8" fill="#adb5bd"/>`
        + (o.sign ? `<line x1="716" y1="26" x2="716" y2="40" stroke="#1d3557" stroke-width="2"/>${Scenes.signMarkup({ kind: 'limit', symbol: 'height', value: o.sign }, 716, 72, 64)}` : '');
      case 'land': return o.markup;
      case 'line': return o.markup;
    }
    return '';
  }

  /* ------------------------------------------------------------ */
  /*  Simulation                                                    */
  /* ------------------------------------------------------------ */

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* night: situations flagged night (vessels by their lights, spars by reflectors) */
  const forMode = mode => mode === 'night' ? EVENTS.filter(e => e.night) : EVENTS.filter(e => e.where === 'both' || e.where === mode);

  const RUN_SIZE = 10;

  /* opts.mode: 'water' | 'chart' | 'night'. A run is RUN_SIZE random situations of the mode. */
  function start(container, opts) {
    const mode = opts.mode || 'water';
    CHART = mode === 'chart';
    NIGHT = mode === 'night';
    const round = opts.events || shuffle(forMode(mode)).slice(0, opts.count || RUN_SIZE);
    const results = [];
    let idx = -1, state = 'idle', objs = [], scroll = 0, speed = SPEED, targetSpeed = SPEED;
    let boatX = LANE.center, boatTargetX = LANE.center, bank = 0, tMan = 0, action = null, collided = null, flashT = 0, event = null, last = 0, raf = 0, bannerT = 0;

    container.innerHTML = `
      <div class="sim">
        <div class="sim-scene">
          <svg viewBox="0 0 ${W} ${H}" class="scene ${NIGHT ? 'night' : 'day'}" xmlns="${SVG_NS}">
            ${Scenes.defs(NIGHT)}
            <rect width="${W}" height="${H}" fill="${CHART ? '#e9f3f8' : 'url(#water)'}"/>
            <g id="simGrid"></g>
            <g id="simWaves"></g>
            <g id="simWorld"></g>
            <g id="simYou"></g>
            <g id="simCompass" transform="translate(745,58)"></g>
            <g transform="translate(14,436)">
              <rect width="206" height="50" rx="8" fill="rgba(11,37,69,0.78)"/>
              <text x="12" y="21" fill="#ffffff" style="font-size:14px;font-weight:700">Veneesi</text>
              <text x="12" y="40" fill="#e8eefc" style="font-size:13px">Korkeus ${BOAT_HEIGHT} m · Syväys ${BOAT_DRAUGHT} m</text>
            </g>
            <rect id="simFlash" width="${W}" height="${H}" fill="#ff3b3b" opacity="0"/>
            <text id="simBanner" x="${W / 2}" y="250" text-anchor="middle" opacity="0" style="font-size:34px;font-weight:800" fill="#ffffff" stroke="#7a0010" stroke-width="6" paint-order="stroke"></text>
            <text id="simHint" x="16" y="30" class="small"></text>
          </svg>
          <span class="scene-tag" id="simTag">Ajossa</span>
        </div>
        <div class="sim-panel">
          <p class="sim-prompt" id="simPrompt">Vene liikkuu – odota tilannetta…</p>
          <div class="sim-controls" id="simControls">
            <button class="sim-btn" data-act="left" disabled><span class="arrow">←</span>Vasemmalle</button>
            <button class="sim-btn" data-act="straight" disabled><span class="arrow">↑</span>Suoraan</button>
            <button class="sim-btn" data-act="right" disabled><span class="arrow">→</span>Oikealle</button>
            <button class="sim-btn stop" data-act="stop" disabled><span class="arrow">■</span>Pysähdy</button>
          </div>
          <div id="simFeedback"></div>
          <p class="hint">Näppäimet: nuolet vasen / ylös / oikea, välilyönti = pysähdy, Enter = jatka.</p>
        </div>
      </div>`;

    const svg = container.querySelector('svg');
    const gWaves = svg.querySelector('#simWaves');
    const gWorld = svg.querySelector('#simWorld');
    const gYou = svg.querySelector('#simYou');
    const flash = svg.querySelector('#simFlash');
    const banner = svg.querySelector('#simBanner');
    const hint = svg.querySelector('#simHint');
    const tag = container.querySelector('#simTag');
    const prompt = container.querySelector('#simPrompt');
    const buttons = [...container.querySelectorAll('.sim-btn')];
    const feedback = container.querySelector('#simFeedback');

    /* wave texture: two stacked copies so it can scroll seamlessly */
    let waveMarkup = '';
    for (let copy = 0; copy < 2; copy++) {
      for (let i = 0; i < 16; i++) {
        const x = (i * 173) % 760 + 20, y = (i * 97) % 480 + 10 - 500 + copy * 500;
        waveMarkup += `<path d="M${x},${y} q10,-5 20,0 t20,0" fill="none" stroke="rgba(255,255,255,${NIGHT ? 0.06 : 0.22})" stroke-width="2" stroke-linecap="round"/>`;
      }
    }
    gWaves.innerHTML = CHART ? '' : waveMarkup;
    const gGrid = svg.querySelector('#simGrid');
    if (CHART) {
      /* chart grid: vertical lines fixed, horizontal lines scroll (two screens tall) */
      let grid = '';
      for (let x = 100; x < W; x += 100) grid += `<line x1="${x}" y1="-${H}" x2="${x}" y2="${H * 2}" stroke="rgba(29,53,87,0.08)" stroke-width="1"/>`;
      for (let y = -H; y <= H; y += 100) grid += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(29,53,87,0.08)" stroke-width="1"/>`;
      gGrid.innerHTML = grid;
    }

    gYou.innerHTML = `<g id="simHull">${Scenes.boatBody({ kind: 'power', you: true }, NIGHT)}${NIGHT ? Scenes.boatLights({ kind: 'power' }) : ''}</g>`;
    const hull = gYou.querySelector('#simHull');

    function setButtons(enabled) { buttons.forEach(b => { b.disabled = !enabled; }); }

    /* Compass rose: "ahead" is always up on screen, so the rose turns with the course.
       heading: 'N' | 'E' | 'S' | 'W' = the direction the boat is travelling. */
    const HEADING_ROT = { N: 0, E: -90, S: 180, W: 90 };
    const HEADING_NAME = { N: 'pohjoiseen', E: 'itään', S: 'etelään', W: 'länteen' };
    const gCompass = svg.querySelector('#simCompass');
    function drawCompass(heading) {
      const rot = HEADING_ROT[heading] || 0;
      const label = (txt, x, y, bold) => `<text transform="translate(${x},${y}) rotate(${-rot})" text-anchor="middle" dominant-baseline="middle" style="font-size:${bold ? 14 : 12}px;font-weight:700" fill="${bold ? '#e63946' : '#1d3557'}">${txt}</text>`;
      gCompass.innerHTML = `
        <circle r="30" fill="rgba(255,255,255,0.88)" stroke="#1d3557" stroke-width="2"/>
        <g transform="rotate(${rot})">
          <path d="M0,-24 L7,4 L0,0 L-7,4 Z" fill="#e63946"/>
          <path d="M0,24 L7,0 L0,4 L-7,0 Z" fill="#1d3557"/>
          ${label('N', 0, -40, true)}${label('E', 40, 0)}${label('S', 0, 40)}${label('W', -40, 0)}
        </g>
        <text y="62" text-anchor="middle" class="small">Kurssi ${HEADING_NAME[heading] || HEADING_NAME.N}</text>`;
    }

    function spawn(e) {
      event = e; objs = []; gWorld.innerHTML = ''; collided = null; action = null; tMan = 0;
      hint.textContent = e.hint || '';
      drawCompass(e.heading || 'N');
      e.shownPrompt = (NIGHT && e.nightPrompt) || e.prompt;
      e.shownExplain = (NIGHT && e.nightExplain) || e.explain;
      prompt.textContent = 'Vene liikkuu – odota tilannetta…';
      feedback.innerHTML = '';
      tag.textContent = 'Ajossa';
      boatTargetX = LANE.center; targetSpeed = SPEED;
      const list = [];
      if (e.land === 'right') list.push({ type: 'land', x: 0, y: 0, markup: shoreline('right', false) });
      if (e.land === 'narrows') list.push({ type: 'land', x: 0, y: 0, markup: shoreline('left', true) + shoreline('right', true) });
      if (e.land === 'channel') list.push({ type: 'land', x: 0, y: 0, markup: channelLand() });
      if (e.fairway) list.push({ type: 'line', x: 0, y: 0, markup: fairwayLine(e.fairway) });
      e.objects.forEach(o => list.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0 }, o)));
      list.forEach(o => {
        o.el = el(objectMarkup(o));
        o.el.setAttribute('transform', `translate(${o.x},${o.y})`);
        gWorld.appendChild(o.el);
        objs.push(o);
      });
      /* the trigger object is the first declared situation object */
      event.trigger = objs.find(o => o.type !== 'land' && o.type !== 'line');
      state = 'approach';
    }

    function next() {
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      idx++;
      if (idx >= round.length) { finish(); return; }
      if (opts.onProgress) opts.onProgress(idx, round.length, results);
      spawn(round[idx]);
    }

    function decide() {
      state = 'decide';
      tag.textContent = 'Valitse';
      prompt.textContent = event.shownPrompt || event.prompt;
      setButtons(true);
      /* highlight around the situation object so it is never missed */
      const t = event.trigger;
      if (t && t.el) {
        const ring = document.createElementNS(SVG_NS, t.type === 'bridge' ? 'rect' : 'circle');
        if (t.type === 'bridge') {
          ring.setAttribute('x', '0'); ring.setAttribute('y', '-44'); ring.setAttribute('width', '800'); ring.setAttribute('height', '88');
        } else {
          ring.setAttribute('r', t.type === 'vessel' ? '70' : '58');
          ring.setAttribute('cy', t.type === 'mark' ? (CHART ? '-20' : '-36') : '0');
        }
        ring.setAttribute('fill', 'none');
        ring.setAttribute('stroke', '#ffb703');
        ring.setAttribute('stroke-width', '4');
        ring.setAttribute('stroke-dasharray', '10 8');
        ring.setAttribute('class', 'sim-ring');
        t.el.appendChild(ring);
      }
      /* The frozen frame must show the final positions: nudge the browser to repaint the SVG
         (a background or throttled tab may otherwise keep showing an older frame). */
      svg.classList.add('decide');
      void svg.getBoundingClientRect();
      requestAnimationFrame(() => svg.classList.remove('decide'));
    }

    function choose(act) {
      if (state !== 'decide') return;
      action = act; state = 'maneuver'; tMan = 0;
      setButtons(false);
      gWorld.querySelectorAll('.sim-ring').forEach(r => r.remove());
      tag.textContent = ACTION_NAME[act];
      prompt.textContent = `Valitsit: ${ACTION_NAME[act]}`;
      if (act === 'left') { boatTargetX = LANE.left; targetSpeed = SPEED; }
      if (act === 'right') { boatTargetX = LANE.right; targetSpeed = SPEED; }
      if (act === 'straight') { targetSpeed = event.followSpeed || SPEED; }
      if (act === 'stop') { targetSpeed = 0; }
      objs.forEach(o => {
        if (o.react === 'headOn' && act === 'right') { o.vx = -110; o.reactUntil = 1.2; }
        if (o.react === 'giveWay' && act === 'straight') { o.slowAt = 0.5; }
      });
    }

    function showBanner(text) {
      banner.textContent = text; banner.setAttribute('opacity', '1'); bannerT = 2.2;
      flash.setAttribute('opacity', '0.45'); flashT = 0.5;
    }

    const AUTO_NEXT_MS = 4000; /* a correct choice shows its explanation briefly, then the trip continues by itself */
    let autoTimer = null;

    function endManeuver() {
      state = 'feedback';
      const ok = event.correct.includes(action) && !collided;
      results.push({ event, action, ok, collided });
      tag.textContent = ok ? 'Oikein' : 'Väärin';
      const lastOne = idx + 1 >= round.length;
      if (ok) {
        /* keep cruising while the explanation shows, then move on without a click */
        targetSpeed = SPEED; boatTargetX = LANE.center;
        feedback.innerHTML = `
          <div class="feedback auto">
            <h3>Oikein!</h3>
            <p>${esc(event.shownExplain || event.explain)}</p>
            ${event.rule ? `<span class="rule">Lähde: ${esc(event.rule)}</span>` : ''}
            <div class="auto-bar"><span style="animation-duration:${AUTO_NEXT_MS}ms"></span></div>
            <span class="rule">${lastOne ? 'Tulos tulee hetken kuluttua' : 'Matka jatkuu automaattisesti'} – Enter nopeuttaa</span>
          </div>`;
        autoTimer = setTimeout(next, AUTO_NEXT_MS);
      } else {
        targetSpeed = 0;
        feedback.innerHTML = `
          <div class="feedback bad">
            <h3>Ei ihan. Oikea valinta: ${event.correct.map(a => ACTION_NAME[a]).join(' tai ')}</h3>
            ${collided ? `<p><strong>${esc(collided)}.</strong></p>` : ''}
            <p>${esc(event.shownExplain || event.explain)}</p>
            ${event.rule ? `<span class="rule">Lähde: ${esc(event.rule)}</span>` : ''}
          </div>
          <div class="actions"><button class="btn" id="simNext">${lastOne ? 'Näytä tulos' : 'Jatka matkaa'}</button></div>`;
        feedback.querySelector('#simNext').addEventListener('click', next);
      }
      if (opts.onAnswer) opts.onAnswer(idx, ok, results);
    }

    function teardown() {
      state = 'done';
      cancelAnimationFrame(raf);
      clearInterval(fallback);
      if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
      document.removeEventListener('keydown', onKey);
    }

    function finish() {
      teardown();
      if (opts.onFinish) opts.onFinish(results, round.length);
    }

    function stop() { teardown(); }

    function update(dt) {
      if (state === 'decide' || state === 'done' || state === 'idle') return;
      const moving = state === 'approach' || state === 'maneuver' || state === 'feedback';
      if (!moving) return;
      speed += (targetSpeed - speed) * Math.min(1, dt * 2.5);
      if (Math.abs(speed) < 0.5) speed = 0;
      scroll += speed * dt;
      boatX += (boatTargetX - boatX) * Math.min(1, dt * 3.5);
      bank = Math.max(-24, Math.min(24, (boatTargetX - boatX) / 5));
      gWaves.setAttribute('transform', `translate(0,${(scroll % 500)})`);
      if (CHART) gGrid.setAttribute('transform', `translate(0,${(scroll % 100)})`);
      hull.setAttribute('transform', `translate(${boatX},${BOAT_Y}) rotate(${-90 + bank}) scale(1.3)`);

      objs.forEach(o => {
        const prevY = o.y;
        o.y += speed * dt + (o.vy || 0) * dt;
        if (o.reactUntil != null) { o.reactUntil -= dt; if (o.reactUntil <= 0) { o.vx = 0; o.reactUntil = null; } }
        if (o.slowAt != null && state !== 'approach') { o.slowAt -= dt; if (o.slowAt <= 0) { o.vx *= 0.25; o.slowAt = null; } }
        o.x += (o.vx || 0) * dt;
        o.el.setAttribute('transform', `translate(${o.x.toFixed(1)},${o.y.toFixed(1)})`);

        if (state === 'maneuver' && !collided) {
          /* collisions with anything that has a hit radius */
          if (o.hit && Math.hypot(o.x - boatX, o.y - BOAT_Y) < o.hit) {
            collided = o.collideText || 'Törmäys'; showBanner('Törmäys!'); targetSpeed = 0; speed = 0;
          }
          /* grounding on the wrong side of a mark, checked when the mark comes abeam */
          if (o.type === 'mark' && o.danger && prevY < BOAT_Y && o.y >= BOAT_Y) {
            const side = boatX < o.x ? 'left' : 'right';
            if (o.danger === 'both' || side === o.danger) {
              collided = o.danger === 'both' ? 'Ajoit karille – viitan ohi ei päässyt kummaltakaan puolelta' : 'Ajoit karille – kiersit viitan väärältä puolelta';
              showBanner('Karille!'); targetSpeed = 0; speed = 0;
            }
          }
        }
      });

      if (state === 'maneuver' && !collided && event.onPass) {
        const o = objs.filter(x => x.type !== 'land' && x.type !== 'line')[event.onPass.obj];
        if (o && !event.onPass.unless.includes(action) && o.y >= BOAT_Y - 40) {
          collided = event.onPass.text; showBanner('Törmäys!'); targetSpeed = 0; speed = 0;
        }
      }

      if (state === 'approach' && event.trigger && event.trigger.y >= (event.triggerY || DECIDE_Y)) decide();
      if (state === 'maneuver') {
        tMan += dt;
        if (tMan >= MANEUVER_TIME || (collided && tMan >= 0.4 && speed === 0)) endManeuver();
      }

      if (flashT > 0) { flashT -= dt; flash.setAttribute('opacity', String(Math.max(0, flashT) * 0.9)); }
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) banner.setAttribute('opacity', '0'); }
    }

    function tick(ts) {
      const dt = Math.min(0.25, last ? (ts - last) / 1000 : 0.016);
      last = ts;
      update(dt);
    }
    function loop(ts) {
      tick(ts);
      raf = requestAnimationFrame(loop);
    }
    /* Throttled or hidden tabs may starve requestAnimationFrame; a timer keeps the simulation moving. */
    const fallback = setInterval(() => { if (state !== 'done' && performance.now() - last > 120) tick(performance.now()); }, 100);

    function onKey(e) {
      if (state === 'decide') {
        const map = { ArrowLeft: 'left', ArrowUp: 'straight', ArrowRight: 'right', ' ': 'stop', ArrowDown: 'stop' };
        if (map[e.key]) { e.preventDefault(); choose(map[e.key]); }
      } else if (state === 'feedback' && e.key === 'Enter') {
        const b = container.querySelector('#simNext');
        if (b) b.click(); else next(); /* no button after a correct choice: Enter skips the wait */
      }
    }

    buttons.forEach(b => b.addEventListener('click', () => choose(b.dataset.act)));
    document.addEventListener('keydown', onKey);
    next();
    raf = requestAnimationFrame(loop);
    return { stop };
  }

  global.Sim = { start, count: mode => forMode(mode || 'water').length, runSize: mode => Math.min(RUN_SIZE, forMode(mode || 'water').length), byId: id => EVENTS.filter(e => e.id === id), ACTION_NAME };
})(window);
