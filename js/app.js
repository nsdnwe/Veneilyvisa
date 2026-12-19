/* Veneilyvisa – quiz application (hash router, no persistence). */
(function () {
  'use strict';

  const ROUND_SIZE = 10;
  const app = document.getElementById('app');

  /* Order here is the order of the cards on the home page; group puts a card under Simulaatio or Monivalinta. */
  const CATS = {
    simWater: {
      group: 'sim',
      title: 'Ajosimulaatio vesillä',
      desc: 'Aja venettä: viitat, rannan merkit ja muut alukset tulevat vastaan. Joka ajolla 10 satunnaista tilannetta.',
      route: '#/ajo/vesilla',
      preview: {
        marks: [{ x: 400, y: 150, kind: 'W' }],
        boats: [{ you: true, x: 400, y: 400, heading: 270, still: true }, { label: 'A', x: 650, y: 170, heading: 180, still: true }]
      }
    },
    simChart: {
      group: 'sim',
      title: 'Ajosimulaatio kartalla',
      desc: 'Aja merikartalla: viitat karttamerkkeinä, väylän suunta ja sillat. Ei väistämistilanteita. Joka ajolla 10 satunnaista tilannetta.',
      route: '#/ajo/kartalla',
      preview: {
        chart: true,
        fairway: { x1: 400, y1: 480, x2: 400, y2: 30, color: 'rgba(29,53,87,0.5)', label: '' },
        marks: [{ x: 320, y: 150, kind: 'red' }, { x: 480, y: 150, kind: 'green' }],
        boats: [{ you: true, x: 400, y: 400, heading: 270, still: true }]
      }
    },
    simNight: {
      group: 'sim',
      title: 'Ajosimulaatio yöllä',
      desc: 'Aja pimeässä: muut alukset tunnistat vain kulkuvaloista ja viitat heijastimista. Joka ajolla 10 satunnaista tilannetta.',
      route: '#/ajo/yolla',
      preview: {
        night: true,
        marks: [{ x: 300, y: 160, kind: 'green' }],
        boats: [{ you: true, x: 400, y: 400, heading: 270, still: true }, { label: 'A', x: 600, y: 150, heading: 180, still: true }]
      }
    },
    marks: {
      group: 'quiz',
      title: 'Merkit ja viitat vesillä',
      desc: 'Tunnista viitta ja linjataulut näkymästä ja päättele, miltä puolelta kierrät.',
      preview: { type: 'mark', bands: ['black', 'yellow'] }
    },
    chart: {
      group: 'quiz',
      title: 'Merkit ja viitat kartalla',
      desc: 'Lue merikartan viittasymbolit ja valitse turvallinen reitti.',
      preview: {
        chart: true,
        marks: [{ x: 300, y: 250, kind: 'W' }, { x: 500, y: 250, kind: 'E' }, { x: 400, y: 120, kind: 'red' }],
        routes: [{ label: 'A', path: 'M400,470 C400,380 570,380 570,250 C570,120 400,120 400,40' }, { label: 'B', path: 'M400,470 L400,40' }],
        boats: [{ you: true, x: 400, y: 470, heading: 270, still: true }]
      }
    },
    signs: {
      group: 'quiz',
      title: 'Vesiliikennemerkit',
      desc: 'Yleisimmät kielto- ja rajoitusmerkit rannoilla ja väylillä: nopeusrajoitus, aallokko, ankkurointi, kapeikot ja sillat.',
      preview: { type: 'sign', sign: { kind: 'limit', symbol: 'speed', value: '9' } }
    },
    day: {
      group: 'quiz',
      title: 'Väistäminen päivällä',
      desc: 'Kuka väistää: kohtaaminen, risteävät kurssit, ohitus, purjeveneet, kapea väylä.',
      preview: { boats: [{ you: true, x: 300, y: 420, heading: 270, still: true }, { label: 'A', x: 620, y: 150, heading: 180, still: true }] }
    },
    night: {
      group: 'quiz',
      title: 'Yöllä: valot ja heijastimet',
      desc: 'Tunnista alukset valoista ja viitat heijastimista, ja päättele, kuka väistää.',
      preview: { type: 'view', lights: [['r', -45, 0], ['g', 45, 0], ['w', 0, -60]], hull: true }
    },
    /* hidden: not offered in the menu, used only by the single-question route #/q/<id> */
    all: { title: 'Kysymys', hidden: true }
  };

  let sim = null; /* running simulation, stopped when leaving the page */
  const SIM_MODE = { simWater: 'water', simChart: 'chart', simNight: 'night' };
  const SIM_PARAM = { water: 'vesilla', chart: 'kartalla', night: 'yolla' };
  const SIM_TITLE = { water: 'Ajosimulaatio vesillä', chart: 'Ajosimulaatio kartalla', night: 'Ajosimulaatio yöllä' };

  let state = null;

  /* ---------- helpers ---------- */

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function setNav(active) {
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === active));
  }

  function mountScene(container, scene, after) {
    container.innerHTML = Scenes.render(scene, after);
    Scenes.restart(container.querySelector('svg'));
  }

  /* ---------- views ---------- */

  function renderHome() {
    setNav('home');
    const counts = { day: 0, night: 0, marks: 0, chart: 0, signs: 0 };
    QUESTIONS.forEach(q => { counts[q.cat]++; });
    counts.all = QUESTIONS.length;
    app.innerHTML = `
      <section class="hero">
        <h1>Harjoittele vesillä liikkumisen säännöt</h1>
        <p>Kuka väistää päivällä ja yöllä? Miltä puolelta viitta tai vastaan tuleva alus kierretään? Vastaa kuvien ja animaatioiden perusteella – saat heti perustelun.</p>
      </section>
      ${[['quiz', 'Monivalinta', 'Kuvapohjaiset kysymykset aihealueittain, 10 kysymyksen kierroksissa.'], ['sim', 'Simulaatio', 'Aja venettä ja valitse joka tilanteessa: vasemmalle, suoraan, oikealle tai pysähdy. Näet valintasi seurauksen.']].map(([group, title, lead]) => `
      <h2 class="section-title">${title}</h2>
      <p class="section-lead">${lead}</p>
      <section class="cards">
        ${Object.keys(CATS).filter(key => !CATS[key].hidden && CATS[key].group === group).map(key => `
          <a class="card" href="${CATS[key].route || '#/visa/' + key}">
            <div data-preview="${key}"></div>
            <h2>${esc(CATS[key].title)}</h2>
            <p>${esc(CATS[key].desc)}</p>
            <span class="count">${group === 'sim' ? `${Sim.count(SIM_MODE[key])} tilannetta · ajo ${Sim.runSize(SIM_MODE[key])} tilannetta` : `${counts[key]} kysymystä · kierros ${Math.min(ROUND_SIZE, counts[key])} kysymystä`}</span>
          </a>`).join('')}
      </section>`).join('')}
      <p class="home-note">Kysymykset arvotaan joka kierrokselle uudelleen. Tuloksia ei tallenneta.</p>`;
    app.querySelectorAll('[data-preview]').forEach(el => {
      el.innerHTML = Scenes.render(CATS[el.dataset.preview].preview, false);
      const svg = el.querySelector('svg');
      svg.setAttribute('class', svg.getAttribute('class'));
      Scenes.restart(svg);
    });
  }

  function startQuiz(cat, onlyId) {
    if (!CATS[cat] || (CATS[cat].hidden && !onlyId)) { location.hash = '#/'; return; }
    let pool = cat === 'all' ? QUESTIONS : QUESTIONS.filter(q => q.cat === cat);
    if (onlyId) pool = pool.filter(q => q.id === onlyId);
    if (!pool.length) { location.hash = '#/'; return; }
    const queue = shuffle(pool).slice(0, ROUND_SIZE).map(q => {
      const order = shuffle(q.options.map((_, i) => i));
      return { q, order, picked: null };
    });
    state = { cat, queue, index: 0, score: 0 };
    renderQuestion();
  }

  function renderQuestion() {
    setNav('home');
    const item = state.queue[state.index];
    const q = item.q;
    const total = state.queue.length;
    const pct = Math.round((state.index / total) * 100);
    app.innerHTML = `
      <section class="quiz">
        <div class="quiz-head">
          <div class="head-left">
            <button class="btn ghost small" id="quit" type="button" aria-label="Keskeytä kierros ja palaa valikkoon">← Keskeytä</button>
            <span class="cat">${esc(CATS[state.cat].title)}</span>
          </div>
          <div class="head-right">
            <span class="progress">Kysymys ${state.index + 1} / ${total}</span>
            ${scoreboard()}
          </div>
        </div>
        <div class="bar"><span style="width:${pct}%"></span></div>
        <div class="scene-wrap">
          <div id="scene"></div>
          <span class="scene-tag" id="sceneTag">Tilanne</span>
        </div>
        <div class="qbody">
          <p class="qtext">${esc(q.q)}</p>
          <ul class="options" id="options">
            ${item.order.map((optIdx, pos) => `
              <li><button class="opt" data-idx="${optIdx}" aria-label="Vaihtoehto ${pos + 1}"><span class="key">${pos + 1}</span>${esc(q.options[optIdx])}</button></li>`).join('')}
          </ul>
          <div id="feedback"></div>
          <p class="hint">Vinkki: vastaa näppäimillä 1–4, siirry eteenpäin Enterillä.</p>
        </div>
      </section>`;
    mountScene(document.getElementById('scene'), q.scene, false);
    app.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => answer(parseInt(btn.dataset.idx, 10))));
    document.getElementById('quit').addEventListener('click', quit);
  }

  /* Score pill plus one dot per question: green = correct, red = wrong, grey = not yet answered. */
  function scoreboard() {
    const dots = state.queue.map((it, i) => {
      const cls = it.picked === null ? (i === state.index ? 'cur' : '') : (it.picked === it.q.answer ? 'ok' : 'no');
      return `<i class="${cls}"></i>`;
    }).join('');
    const answered = state.queue.filter(it => it.picked !== null).length;
    return `<span class="scorepill" title="Oikein ${state.score} / vastattu ${answered}"><strong>${state.score}</strong> oikein<span class="dots">${dots}</span></span>`;
  }

  function refreshScoreboard() {
    const el = app.querySelector('.scorepill');
    if (el) el.outerHTML = scoreboard();
  }

  /* Inline two-step confirmation instead of a browser dialog. */
  function quit() {
    const left = app.querySelector('.head-left');
    if (!left || left.querySelector('.quit-confirm')) return;
    left.innerHTML = `<span class="quit-confirm">Keskeytetäänkö kierros?
      <button class="btn small" id="quitYes" type="button">Kyllä, valikkoon</button>
      <button class="btn ghost small" id="quitNo" type="button">Jatka</button></span>`;
    document.getElementById('quitYes').addEventListener('click', () => { state = null; location.hash = '#/'; });
    document.getElementById('quitNo').addEventListener('click', () => {
      left.innerHTML = `<button class="btn ghost small" id="quit" type="button" aria-label="Keskeytä kierros ja palaa valikkoon">← Keskeytä</button>
        <span class="cat">${esc(CATS[state.cat].title)}</span>`;
      document.getElementById('quit').addEventListener('click', quit);
    });
  }

  function answer(idx) {
    const item = state.queue[state.index];
    if (item.picked !== null) return;
    item.picked = idx;
    const q = item.q;
    const correct = idx === q.answer;
    if (correct) state.score++;

    app.querySelectorAll('.opt').forEach(btn => {
      const i = parseInt(btn.dataset.idx, 10);
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('correct');
      else if (i === idx) btn.classList.add('wrong');
      else btn.classList.add('dim');
    });

    const last = state.index + 1 >= state.queue.length;
    document.getElementById('feedback').innerHTML = `
      <div class="feedback ${correct ? '' : 'bad'}">
        <h3>${correct ? 'Oikein!' : 'Ei ihan.'} ${correct ? '' : 'Oikea vastaus: ' + esc(q.options[q.answer])}</h3>
        <p>${esc(q.explain)}</p>
        ${q.rule ? `<span class="rule">Lähde: ${esc(q.rule)}</span>` : ''}
      </div>
      <div class="actions">
        <button class="btn" id="next">${last ? 'Näytä tulos' : 'Seuraava kysymys'}</button>
      </div>`;
    document.getElementById('next').addEventListener('click', next);
    refreshScoreboard();
    const pill = app.querySelector('.scorepill');
    if (pill) pill.classList.add(correct ? 'bump-ok' : 'bump-no');

    /* show the resolution: result scene or the same scene with manoeuvres */
    const wrap = document.querySelector('.scene-wrap');
    const sceneEl = document.getElementById('scene');
    const resultScene = q.result || (q.scene.boats && q.scene.boats.some(b => b.after) ? q.scene : null);
    if (resultScene) {
      let showingResult = true;
      mountScene(sceneEl, resultScene, true);
      document.getElementById('sceneTag').textContent = 'Ratkaisu';
      const toggle = document.createElement('button');
      toggle.className = 'scene-toggle';
      toggle.textContent = 'Näytä alkutilanne';
      toggle.addEventListener('click', () => {
        showingResult = !showingResult;
        mountScene(sceneEl, showingResult ? resultScene : q.scene, showingResult);
        document.getElementById('sceneTag').textContent = showingResult ? 'Ratkaisu' : 'Tilanne';
        toggle.textContent = showingResult ? 'Näytä alkutilanne' : 'Näytä ratkaisu';
      });
      wrap.appendChild(toggle);
    }
    wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function next() {
    state.index++;
    if (state.index >= state.queue.length) renderResult();
    else renderQuestion();
  }

  function renderResult() {
    const total = state.queue.length, score = state.score;
    const ratio = score / total;
    let title, text;
    if (ratio === 1) { title = 'Täydet pisteet – kippari!'; text = 'Säännöt ovat hallussa. Kokeile toista aihealuetta tai sekoitusta.'; }
    else if (ratio >= 0.8) { title = 'Hienoa, vahva suoritus'; text = 'Muutama kohta kannattaa vielä kerrata – katso alta, mitkä menivät väärin.'; }
    else if (ratio >= 0.5) { title = 'Hyvä alku'; text = 'Perusteet ovat kunnossa. Kertaa muistisäännöt ja yritä uudelleen.'; }
    else { title = 'Vielä harjoiteltavaa'; text = 'Lue muistisäännöt rauhassa läpi ja palaa sitten visaan – toistot tekevät mestarin.'; }

    app.innerHTML = `
      <section class="quiz result">
        <div class="score">${score}<small> / ${total}</small></div>
        <h2>${esc(title)}</h2>
        <p>${esc(text)}</p>
        <div class="actions" style="justify-content:center">
          <a class="btn" href="#/visa/${state.cat}" id="again">Uusi kierros</a>
          <a class="btn ghost" href="#/saannot">Muistisäännöt</a>
          <a class="btn ghost" href="#/">Valikkoon</a>
        </div>
        <div class="review">
          <h3>Kierroksen kysymykset</h3>
          <ol>
            ${state.queue.map(it => `<li><span class="${it.picked === it.q.answer ? 'ok' : 'no'}">${it.picked === it.q.answer ? '✓' : '✗'}</span> ${esc(it.q.q)}${it.picked === it.q.answer ? '' : `<br><small>Oikea vastaus: ${esc(it.q.options[it.q.answer])}</small>`}</li>`).join('')}
          </ol>
        </div>
      </section>`;
    document.getElementById('again').addEventListener('click', e => { e.preventDefault(); startQuiz(state.cat); });
  }

  function renderRules() {
    setNav('rules');
    const buoy = (sc, name, desc) => `<div class="tile">${Scenes.buoyIcon(sc)}<strong>${esc(name)}</strong><span>${esc(desc)}</span></div>`;
    const lights = (list, name, desc) => `<div class="tile">${Scenes.lightsIcon(list)}<strong>${esc(name)}</strong><span>${esc(desc)}</span></div>`;
    const shapeTile = (kind, vessel, name, desc) => `<div class="tile">${Scenes.dayShapeIcon(kind, vessel)}<strong>${esc(name)}</strong><span>${esc(desc)}</span></div>`;
    const signTile = (spec, name, desc) => `<div class="tile">${Scenes.signIcon(spec)}<strong>${esc(name)}</strong><span>${esc(desc)}</span></div>`;
    app.innerHTML = `
      <article class="rules">
        <h1>Muistisäännöt</h1>
        <p>Tiivistelmä vesiliikenteen sääntöjen, vesiliikennemerkkien ja IALA A -viitoitusjärjestelmän keskeisistä kohdista huviveneilijän näkökulmasta. Täydelliset säännöt löytyvät vesiliikennelaista ja Meriteiden säännöistä.</p>

        <h2>Kuka väistää?</h2>
        <ul>
          <li><strong>Väistämisjärjestys:</strong> konealus väistää purjealusta, kalastavaa alusta, ohjailukyvyltään rajoitettua ja ohjailukyvytöntä alusta. Purjealus väistää kalastavaa, rajoitettua ja ohjailukyvytöntä.</li>
          <li><strong>Ohittava väistää aina</strong> – myös purjevene, joka ohittaa moottoriveneen.</li>
          <li><strong>Kohtaaminen</strong> (kaksi konealusta vastakkain): molemmat kääntyvät oikealle, sivuutus vasen kylki vasenta kylkeä vasten.</li>
          <li><strong>Risteävät kurssit</strong> (kaksi konealusta): se väistää, jonka <em>oikealla</em> puolella toinen on. Kurssinsa pitävä pitää kurssin ja nopeuden.</li>
          <li><strong>Purjeveneet keskenään:</strong> eri halssit → paapuurihalssilla (tuuli vasemmalta) oleva väistää. Sama halssi → tuulen puolella oleva väistää.</li>
          <li><strong>Moottorilla kulkeva purjevene</strong> on konealus (päivämerkki: kartio kärki alas).</li>
          <li><strong>Kapea väylä:</strong> kulje oikeaa reunaa. Alle 20 m vene ja purjevene eivät saa estää alusta, joka voi kulkea vain väylässä.</li>
          <li><strong>Lossi</strong> kulkee vaijerin varassa eikä voi väistää: muut väistävät lossia. Päivämerkkinä kaksi mustaa palloa päällekkäin. Älä aja liikkuvan lossin editse äläkä sen ja rannan välistä – vaijeri on lähellä pintaa. Pysähdy ja odota, että lossi on rannassa.</li>
          <li><strong>Väistö</strong> tehdään ajoissa, selvästi ja riittävän suurena – mieluiten kääntymällä oikealle ja menemällä toisen perän taakse.</li>
          <li><strong>Päivämerkit</strong> ovat mustia kuvioita mastossa. Ne kertovat, mitä alus tekee ja kuka väistää:</li>
        </ul>
        <div class="grid signs shapes">
          ${shapeTile('nuc', 'ship', 'Ohjailukyvytön', 'kaksi palloa – kaikki väistävät')}
          ${shapeTile('ram', 'ship', 'Rajoitettu ohjailukyky', 'pallo–kuvio–pallo – kaikki väistävät')}
          ${shapeTile('fishing', 'fish', 'Kalastusalus', 'kartiot kärjet vastakkain – kone- ja purjealus väistävät')}
          ${shapeTile('cone', 'sail', 'Purjevene moottorilla', 'kartio kärki alas – on konealus')}
          ${shapeTile('anchor', 'power', 'Ankkurissa', 'yksi pallo – kierrä kaukaa')}
          ${shapeTile('ferry', 'ferry', 'Lossi', 'kaksi palloa päällekkäin – muut väistävät')}
        </div>

        <h2>Merkit ja viitat (IALA A)</h2>
        <ul>
          <li><strong>Lateraalimerkit</strong> väylän suuntaan kuljettaessa: punainen jää vasemmalle, vihreä oikealle. Vastasuuntaan päinvastoin. Väylän suunta näkyy kartassa nuolena, yleensä mereltä satamaan.</li>
          <li><strong>Kardinaalimerkit</strong> nimetään sen ilmansuunnan mukaan, jolta puolelta ne kierretään. Musta osa kertoo suunnan: ylhäällä = pohjoinen, alhaalla = etelä, molemmissa päissä = itä, keskellä = länsi. Suomen viitoissa ei ole huippumerkkejä.</li>
          <li><strong>Karimerkki</strong> (musta, punainen vyö): vaara merkin kohdalla – kierrä kaukaa. <strong>Turvavesimerkki</strong> (puna-valkoiset pystyraidat): turvallista vettä joka puolella. <strong>Erikoismerkki</strong> (keltainen): katso kartta.</li>
          <li><strong>Yöllä</strong> viitoissa ei ole valoja vaan heijastimet: lateraaliviitoissa punainen tai vihreä, kardinaaliviitoissa sininen (= musta) ja keltainen samassa järjestyksessä kuin päivävärit.</li>
          <li><strong>Linjataulut:</strong> olet linjalla, kun taulut ovat päällekkäin. Ohjaa aina alemman taulun puolelle.</li>
        </ul>
        <div class="grid">
          ${buoy({ bands: ['red'] }, 'Punainen lateraali', 'jää vasemmalle väylän suuntaan')}
          ${buoy({ bands: ['green'] }, 'Vihreä lateraali', 'jää oikealle väylän suuntaan')}
          ${buoy({ bands: ['black', 'yellow'] }, 'Pohjoisviitta', 'kierrä pohjoispuolelta')}
          ${buoy({ bands: ['black', 'yellow', 'black'] }, 'Itäviitta', 'kierrä itäpuolelta')}
          ${buoy({ bands: ['yellow', 'black'] }, 'Eteläviitta', 'kierrä eteläpuolelta')}
          ${buoy({ bands: ['yellow', 'black', 'yellow'] }, 'Länsiviitta', 'kierrä länsipuolelta')}
          ${buoy({ bands: ['black', 'red', 'black'] }, 'Karimerkki', 'vaara merkin kohdalla')}
          ${buoy({ stripes: true }, 'Turvavesimerkki', 'turvallista vettä ympärillä')}
          ${buoy({ bands: ['yellow'] }, 'Erikoismerkki', 'katso merkitys kartasta')}
        </div>

        <h2>Vesiliikennemerkit</h2>
        <ul>
          <li><strong>Kieltomerkit:</strong> valkoinen pohja, punainen reunus ja punainen vinoviiva – ankkurin käyttökielto, kiinnittymiskielto, ohittamiskielto, kohtaamiskielto ja aallokon aiheuttamisen kielto.</li>
          <li><strong>Rajoitusmerkit:</strong> punainen reunus ilman vinoviivaa – nopeusrajoitus (km/h) sekä rajoitettu alikulkukorkeus (kolmio ylhäällä), kulkusyvyys (kolmio alhaalla) ja kulkuleveys (kolmiot sivuilla), metreinä.</li>
          <li><strong>Muut:</strong> vaakapalkki = pysähtymismerkki, pystypalkki = yleinen varoitusmerkki, musta ympyrä = annettava äänimerkki, pystyaallot = voimakas virtaus. Keltainen KAAPELI-taulu osoittaa vedenalaisen kaapelin tai putken.</li>
          <li>Apukilpi merkin alla voi kertoa matkan (esim. 500 m) tai suunnan, jota merkki koskee. Kiinnittymiskielto on aina rannassa tai laiturissa.</li>
        </ul>
        <div class="grid signs">
          ${signTile({ kind: 'limit', symbol: 'speed', value: '9' }, 'Nopeusrajoitus', 'km/h')}
          ${signTile({ kind: 'ban', symbol: 'wave' }, 'Aallokon aiheuttamisen kielto', 'hidasta ajoissa')}
          ${signTile({ kind: 'ban', symbol: 'anchor' }, 'Ankkurin käyttökielto', 'kaapeli tai putki pohjassa')}
          ${signTile({ kind: 'ban', symbol: 'bollard' }, 'Kiinnittymiskielto', 'rannassa tai laiturissa')}
          ${signTile({ kind: 'ban', symbol: 'overtake' }, 'Ohittamiskielto', 'kapeikossa')}
          ${signTile({ kind: 'ban', symbol: 'meet' }, 'Kohtaamiskielto', 'yksi suunta kerrallaan')}
          ${signTile({ kind: 'limit', symbol: 'height', value: '24,5' }, 'Alikulkukorkeus rajoitettu', 'metriä')}
          ${signTile({ kind: 'limit', symbol: 'depth', value: '2,4' }, 'Kulkusyvyys rajoitettu', 'metriä')}
          ${signTile({ kind: 'limit', symbol: 'width', value: '14,5' }, 'Kulkuleveys rajoitettu', 'metriä')}
          ${signTile({ kind: 'limit', symbol: 'stop' }, 'Pysähtymismerkki', 'pysähdy ja odota')}
          ${signTile({ kind: 'limit', symbol: 'warn' }, 'Yleinen varoitusmerkki', '')}
          ${signTile({ kind: 'limit', symbol: 'horn' }, 'Annettava äänimerkki', '')}
          ${signTile({ kind: 'limit', symbol: 'current' }, 'Voimakas virtaus', '')}
          ${signTile({ kind: 'board', text: 'KAAPELI' }, 'Kaapeli- ja johtotaulu', 'älä ankkuroi')}
        </div>
        <h2>Valot yöllä</h2>
        <ul>
          <li><strong>Sivuvalot:</strong> punainen vasemmalla, vihreä oikealla (112,5°). <strong>Perävalo</strong> valkoinen taakse (135°). <strong>Mastovalo</strong> valkoinen eteen (225°) – vain konealuksilla.</li>
          <li><strong>Punainen valo = väistä</strong> (näet aluksen vasemman kyljen, se on oikealla puolellasi). <strong>Vihreä = pidä kurssi</strong>, toinen väistää.</li>
          <li><strong>Punainen + vihreä + valkoinen</strong> yhtä aikaa: konealus tulee suoraan vastaan – näet sen keulan, joten vihreä on vasemmallasi ja punainen oikeallasi. Ilman valkoista: purjevene vastaan.</li>
          <li><strong>Yksi valkoinen</strong> valo: perävalo (ohitat) tai ankkurissa oleva alus tai alle 7 m vene.</li>
          <li><strong>Lossi</strong> näyttää yöllä ja huonossa näkyvyydessä kolmea punaista valoa tasasivuisen kolmion muodossa kärki ylöspäin.</li>
        </ul>
        <div class="lights-row">
          ${lights([['g', -40, 10], ['r', 40, 10], ['w', 0, -40]], 'Konealus vastaan', 'molemmat kääntyvät oikealle')}
          ${lights([['g', -40, 10], ['r', 40, 10]], 'Purjevene vastaan', 'konealus väistää')}
          ${lights([['r', 0, -30], ['w', 0, 10]], 'Kalastusalus', 'punainen yli valkoisen (troolari: vihreä)')}
          ${lights([['r', 0, -30], ['r', 0, 10]], 'Ohjailukyvytön', 'kaksi punaista')}
          ${lights([['r', 0, -45], ['w', 0, -10], ['r', 0, 25]], 'Rajoitettu ohjailukyky', 'punainen–valkoinen–punainen')}
          ${lights([['w', 0, -45], ['w', 0, -15], ['g', -40, 25], ['r', 40, 25]], 'Hinaaja', 'kaksi mastovaloa päällekkäin')}
          ${lights([['w', 0, -30], ['r', 0, 10]], 'Luotsialus', 'valkoinen yli punaisen')}
          ${lights([['w', 0, 0]], 'Ankkurissa', 'yksi valkoinen ympäri näkyvä')}
          ${lights([['r', 0, -34], ['r', -30, 18], ['r', 30, 18]], 'Lossi', 'kolme punaista kolmiossa, kärki ylös')}
        </div>

        <div class="actions" style="justify-content:center;margin-top:24px"><a class="btn" href="#/">Harjoittelemaan</a></div>
      </article>`;
    window.scrollTo(0, 0);
  }

  /* ---------- driving simulation page ---------- */

  /* param: 'vesilla' | 'kartalla' | 'yolla' | a situation id such as 'a7' (debug; c = chart, n = night) | undefined (= vesillä).
     onlyId: optional situation id to run in the given mode, e.g. #/ajo/yolla/a5 */
  function renderSim(param, onlyId) {
    setNav('home');
    state = null;
    const isId = param && /^[acn]\d+$/.test(param);
    const only = isId ? Sim.byId(param) : (onlyId ? Sim.byId(onlyId) : null);
    if ((isId || onlyId) && !only.length) { location.hash = '#/'; return; }
    const mode = param === 'kartalla' || (isId && param.startsWith('c')) ? 'chart'
      : (param === 'yolla' || (isId && param.startsWith('n')) ? 'night' : 'water');
    const title = SIM_TITLE[mode];
    const total = only ? only.length : Sim.runSize(mode);
    app.innerHTML = `
      <section class="quiz">
        <div class="quiz-head">
          <div class="head-left">
            <a class="btn ghost small" href="#/">← Keskeytä</a>
            <span class="cat">${title}</span>
          </div>
          <div class="head-right">
            <span class="progress" id="simProgress">Tilanne 1 / ${total}</span>
            <span class="scorepill" id="simScore"><strong>0</strong> oikein<span class="dots">${'<i></i>'.repeat(total)}</span></span>
          </div>
        </div>
        <div class="bar"><span id="simBar" style="width:0%"></span></div>
        <div id="simHost"></div>
      </section>`;
    const refresh = (i, results) => {
      document.getElementById('simProgress').textContent = `Tilanne ${Math.min(i + 1, total)} / ${total}`;
      document.getElementById('simBar').style.width = `${Math.round((results.length / total) * 100)}%`;
      const score = results.filter(r => r.ok).length;
      const dots = Array.from({ length: total }, (_, k) => `<i class="${results[k] ? (results[k].ok ? 'ok' : 'no') : (k === results.length ? 'cur' : '')}"></i>`).join('');
      document.getElementById('simScore').innerHTML = `<strong>${score}</strong> oikein<span class="dots">${dots}</span>`;
    };
    sim = Sim.start(document.getElementById('simHost'), {
      mode,
      events: only || undefined,
      onProgress: (i, n, results) => refresh(i, results),
      onAnswer: (i, ok, results) => refresh(i, results),
      onFinish: (results) => renderSimResult(results, total, param)
    });
  }

  function renderSimResult(results, total, param) {
    const score = results.filter(r => r.ok).length;
    const ratio = score / total;
    const title = ratio === 1 ? 'Täydet pisteet – kippari!' : ratio >= 0.8 ? 'Hieno ajo' : ratio >= 0.5 ? 'Hyvä alku' : 'Vielä harjoiteltavaa';
    app.innerHTML = `
      <section class="quiz result">
        <div class="score">${score}<small> / ${total}</small></div>
        <h2>${esc(title)}</h2>
        <p>${results.some(r => r.collided) ? 'Matkalla sattui törmäys tai karilleajo – katso alta, missä.' : 'Ei törmäyksiä eikä karilleajoja.'}</p>
        <div class="actions" style="justify-content:center">
          <a class="btn" href="#/ajo/${/^[acn]\d+$/.test(param || '') ? param : (param || 'vesilla')}" id="simAgain">Uusi ajo</a>
          <a class="btn ghost" href="#/saannot">Muistisäännöt</a>
          <a class="btn ghost" href="#/">Valikkoon</a>
        </div>
        <div class="review">
          <h3>Ajon tilanteet</h3>
          <ol>
            ${results.map(r => `<li><span class="${r.ok ? 'ok' : 'no'}">${r.ok ? '✓' : '✗'}</span> ${esc(r.event.prompt)}<br><small>Valintasi: ${Sim.ACTION_NAME[r.action]}${r.ok ? '' : ' · oikein: ' + r.event.correct.map(a => Sim.ACTION_NAME[a]).join(' tai ')}${r.collided ? ' · ' + esc(r.collided) : ''}</small></li>`).join('')}
          </ol>
        </div>
      </section>`;
    document.getElementById('simAgain').addEventListener('click', e => { e.preventDefault(); renderSim(param); });
  }

  /* ---------- router ---------- */

  function route() {
    if (sim) { sim.stop(); sim = null; }
    const hash = location.hash || '#/';
    const m = hash.match(/^#\/visa\/(\w+)$/);
    const single = hash.match(/^#\/q\/(\w+)$/);
    const ajo = hash.match(/^#\/ajo(?:\/(\w+))?(?:\/(\w+))?$/);
    if (m) startQuiz(m[1]);
    else if (single) startQuiz('all', single[1]);
    else if (ajo) renderSim(ajo[1], ajo[2]);
    else if (hash === '#/saannot') renderRules();
    else renderHome();
    if (!m) window.scrollTo(0, 0);
  }

  document.addEventListener('keydown', e => {
    if (!state || !app.querySelector('.options')) return;
    const item = state.queue[state.index];
    if (!item) return;
    if (/^[1-4]$/.test(e.key) && item.picked === null) {
      const btn = app.querySelectorAll('.opt')[parseInt(e.key, 10) - 1];
      if (btn) btn.click();
    } else if (e.key === 'Enter' && item.picked !== null) {
      const nextBtn = document.getElementById('next');
      if (nextBtn) nextBtn.click();
    }
  });

  window.addEventListener('hashchange', route);
  route();
})();
