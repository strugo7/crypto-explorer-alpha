import { bilingual as b, fieldsForLayer, layers, scenarios } from './network.mjs';
import { lessons, recaps } from './course.mjs';
import { speakerLessons } from './speaker-notes.mjs';
import { buildPacketTrace, packetStage, packetSteps } from './packet-bytes.mjs';
import { renderPacketInspector, selectedPacketPart } from './packet-inspector.mjs';
import { labs } from './labs.mjs';
import { labels, guidedDemos } from './ui.mjs';
import { connectNetworkScene, networkScene } from './network-scene.mjs';
import { keyExample, keyFeedback, keySimulatorIntro, keySimulatorTitle, renderKeySimulator } from './key-simulator.mjs';
import { sha256, encrypt, decrypt, sign, verify, hex, flipFirstByte } from './crypto.mjs';

const app = document.querySelector('#app');
const announce = document.createElement('div');
announce.className = 'sr-only';
announce.setAttribute('role', 'status');
app.after(announce);

const selection = new Map();
const draftByLesson = new Map();
const keyExamples = { dh: keyExample('dh'), rsa: keyExample('rsa') };
let lessonKeyMode = 'dh';
let language = readLanguage();
let route;
let currentUrl = location.href;
let activeField = 0;
let packetOffset = null;
const packetTraces = new Map();
let networkView = 'network';
let mobileMapOpen = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stepDuration = 1720;
const playbackRates = [0.5, 1, 1.5, 2];
const playback = { progress: 0, frame: null, auto: false, rate: 1, previousTime: null };
let paintNetwork;
let answers = readAnswers();

const symbols = {
  layers: '<path d="m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
  book: '<path d="M4 5h5a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4Zm16 0h-5a3 3 0 0 0-3 3v12a3 3 0 0 1 3-3h5Z"/>',
  flask: '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16m-8-8c4 5 4 11 0 16m0-16c-4 5-4 11 0 16"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 7M4 5v6h6"/>',
  play: '<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="2.5"/>',
  lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  brackets: '<path d="M8 5H4v14h4m8-14h4v14h-4m-4-11-2 8"/>',
  check: '<path d="m5 12 4 4 10-10"/>',
};

function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
}

const tr = (value) => value[language];
const l = (key) => tr(labels[key]);
const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const technicalRun = /[A-Za-z][A-Za-z0-9]*(?:(?:[._/+=–-]| (?=[A-Za-z0-9]))[A-Za-z0-9]+)*/g;
function t(value) {
  const text = tr(value);
  const isolated = language === 'he' && /[א-ת]/.test(text)
    ? text.replace(technicalRun, (term) => `\u2066${term}\u2069`)
    : text;
  return esc(isolated);
}
const findScenario = (id) => scenarios.find((item) => item.id === id);
const findLesson = (id) => lessons.find((item) => item.id === id);
const byLayer = (id) => layers.find((item) => item.id === id);
const number = (value) => String(value).padStart(2, '0');
const mapUrl = (scenario, step = scenario.steps[0], layer = scenario.layer) => `#map/${scenario.id}/${step.id}/${layer}`;
const lessonUrl = (id) => `#lesson/${id}`;
const labUrl = (id) => `#lab/${id}`;
const hasLocalSlides = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  && new URL('./', location.href).pathname.endsWith('/site/');
const rawUrl = (filename) => `../Raw/${encodeURIComponent(filename)}`;

function rawReference(label, href) {
  return hasLocalSlides ? `<a class="inline-link" href="${href}">${label}</a>`
    : `<span class="source-reference">${label}</span>`;
}
const isActive = (page, ...names) => names.includes(page) ? ' aria-current="page"' : '';
const pressed = (state) => `aria-pressed="${Boolean(state)}"`;
const focusKey = (key) => `data-focus="${key}"`;
const secure = () => Boolean(globalThis.crypto?.subtle);

function readLanguage() {
  try { return localStorage.getItem('crypto-explorer-language') === 'en' ? 'en' : 'he'; }
  catch { return 'he'; }
}

function readAnswers() {
  try {
    const saved = JSON.parse(localStorage.getItem('crypto-explorer-answers') || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}

function writePreference(key, value) {
  try { localStorage.setItem(`crypto-explorer-${key}`, value); }
  catch { /* Session state still works when storage is disabled. */ }
}

function getRoute() {
  const [page = 'map', id, phase, selectedLayer] = location.hash.slice(1).split('/');
  if (page === '' || page === 'map') {
    const scenario = findScenario(id) || scenarios[0];
    const step = scenario.steps.find((item) => item.id === phase) || scenario.steps[0];
    const layer = byLayer(Number(selectedLayer));
    return { page: 'map', scenario, step, layer: layer?.scenarios.includes(scenario.id) ? layer : byLayer(scenario.layer) };
  }
  if (page === 'simulator') return { page, mode: id === 'rsa' ? 'rsa' : 'dh' };
  if (page === 'lesson') {
    const lesson = findLesson(id);
    return lesson ? { page, lesson } : { page: 'missing' };
  }
  if (page === 'lab') {
    const lab = labs.find((item) => item.id === id);
    return lab ? { page, lab } : { page: 'missing' };
  }
  return { page: ['lessons', 'labs'].includes(page) ? page : 'missing' };
}

function header() {
  return `<a class="skip" href="#main-content">${l('skip')}</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="#map" dir="ltr" ${focusKey('brand')}>
          <span class="brand-icon">${icon('layers')}</span>
          <span>Crypto<span class="brand-accent"> Explorer</span></span>
        </a>
        <nav class="top-nav" aria-label="${l('navigation')}">
          <a href="#map"${isActive(route.page, 'map')} ${focusKey('nav-map')}>${icon('layers')} ${l('map')}</a>
          <a href="#lessons"${isActive(route.page, 'lessons', 'lesson')} ${focusKey('nav-lessons')}>${icon('book')} ${l('course')}</a>
          <a href="#labs"${isActive(route.page, 'labs', 'lab')} ${focusKey('nav-labs')}>${icon('flask')} ${l('labs')}</a>
          <a href="#simulator"${isActive(route.page, 'simulator')} ${focusKey('nav-simulator')}>${icon('lock')} ${l('simulator')}</a>
        </nav>
        <div class="locale" role="group" aria-label="${l('language')}" dir="ltr">
          ${icon('globe')}
          <button type="button" data-language="he" lang="he" ${pressed(language === 'he')} ${focusKey('lang-he')}>עברית</button>
          <button type="button" data-language="en" lang="en" ${pressed(language === 'en')} ${focusKey('lang-en')}>EN</button>
        </div>
      </div>
    </header>`;
}

const layerLessons = {
  7: ['channels', 'zkp'],
  6: ['hybrid', 'blocks'],
  5: ['trust', 'public-key', 'quantum'],
  4: ['channels', 'foundations'],
  3: ['channels', 'policy'],
  2: ['channels', 'policy'],
  1: ['foundations'],
};

function layerList(layer) {
  return `<aside class="layer-panel">
    <div class="panel-title">
      <div><h2>${l('stack')}</h2><p>${l('stackHint')}</p></div>
      <span class="panel-icon">${icon('layers')}</span>
    </div>
    <button class="map-disclosure" type="button" aria-expanded="${mobileMapOpen}" aria-controls="map-layer-options" data-map-disclosure ${focusKey('map-disclosure')}>
      <span>${l('layer')} ${layer.id} · ${t(layer.name)}</span>${icon('down')}
    </button>
    <ol class="layer-list" id="map-layer-options" data-open="${mobileMapOpen}">
      ${layers.map((item) => {
        const next = item === layer ? route.scenario : findScenario(item.scenarios[0]);
        const phase = next === route.scenario ? route.step : next.steps[0];
        return `<li><a href="${mapUrl(next, phase, item.id)}" ${item === layer ? 'aria-current="true"' : ''} ${focusKey(`layer-${item.id}`)}>
          <span class="layer-index" dir="ltr">${number(item.id)}</span>
          <span class="layer-name"><strong>${t(item.name)}</strong><small dir="ltr">${item.standard}</small></span>
          ${icon('chevron', 'directional layer-chevron')}
        </a></li>`;
      }).join('')}
    </ol>
    <section class="layer-detail">
      <h3>${l('layer')} ${layer.id} · ${t(layer.name)}</h3>
      <p>${t(layer.description)}</p>
      <small>${l('modelNote')}</small>
      <nav class="layer-lessons" aria-label="${l('relatedLessons')}">
        ${layerLessons[layer.id].map((id) => `<a class="inline-link" href="${lessonUrl(id)}">${t(findLesson(id).title)}</a>`).join('')}
      </nav>
    </section>
  </aside>`;
}

function packetCallout(step, field) {
  return `<div class="packet-callout"><span class="state-dot ${step.state}"></span><bdi>${step.packet}</bdi><span class="callout-status">${l(step.state)}</span><bdi class="callout-field">${field.label}</bdi>${field.preview ? `<code class="callout-bytes" dir="ltr">${field.preview}</code>` : ''}</div>`;
}

function networkDiagram(scenario, step, field) {
  return `<div class="diagram" data-state="${step.state}" data-direction="${step.direction}" data-field-state="${field.status}">
    <div class="scene-toolbar"><span class="scene-scope">${icon('lock')}${l('boundary')}</span><span>${t(scenario.scope)}</span></div>
    ${networkScene(scenario, step, scenario.nodes.map(t), t(scenario.title), esc(field.label))}
    ${packetCallout(step, field)}
  </div>`;
}

function sequenceDiagram(scenario, step, field) {
  return `<div class="sequence-view" data-field-state="${field.status}">
    <div class="sequence-names" dir="ltr">${scenario.nodes.map((node) => `<span dir="auto">${t(node)}</span>`).join('')}</div>
    <div class="sequence-rows" dir="ltr">${scenario.steps.map((item) =>
      `<button class="sequence-row" type="button" data-direction="${item.direction}" data-state="${item.state}" data-phase="${item.id}" ${pressed(item === step)} ${focusKey(`sequence-${item.id}`)}>
        <span class="sequence-stroke"></span><bdi>${item.packet}</bdi>
      </button>`).join('')}</div>
    ${packetCallout(step, field)}
  </div>`;
}

function playerControls(scenario, step) {
  const index = scenario.steps.indexOf(step);
  return `<div class="player">
    <select class="speed-control" data-speed aria-label="${l('speed')}" dir="ltr" ${focusKey('speed')}>
      ${playbackRates.map((rate) => `<option value="${rate}" ${playback.rate === rate ? 'selected' : ''}>${rate}×</option>`).join('')}
    </select>
    <button class="square-button" type="button" data-control="prev" title="${l('prev')}" aria-label="${l('prev')}" aria-disabled="${index === 0}" ${focusKey('prev')}>${icon('chevron', 'directional previous')}</button>
    <button class="play-button" type="button" data-control="play" ${focusKey('play')}>${icon(playing() ? 'pause' : 'play')}${playing() ? l('pause') : l('play')}</button>
    <button class="square-button" type="button" data-control="next" title="${l('next')}" aria-label="${l('next')}" aria-disabled="${index === scenario.steps.length - 1}" ${focusKey('next')}>${icon('chevron', 'directional')}</button>
    <button class="square-button" type="button" data-control="reset" title="${l('reset')}" aria-label="${l('reset')}" ${focusKey('reset')}>${icon('reset')}</button>
  </div>`;
}

function messageFlow(scenario, step) {
  const index = scenario.steps.indexOf(step);
  return `<section class="timeline panel" aria-label="${l('guide')}">
    <div class="timeline-top">
      <div class="timeline-heading"><h2>${l('guide')}</h2><span class="sequence-count" dir="ltr">${number(index + 1)} / ${number(scenario.steps.length)}</span></div>
    </div>
    <ol class="steps">${scenario.steps.map((item, i) => `<li>
      <button type="button" class="step-button" data-phase="${item.id}" ${pressed(item === step)} ${focusKey(`phase-${item.id}`)}>
        <span class="step-number" dir="ltr">${number(i + 1)}</span>
        <span><strong>${t(item.title)}</strong><small dir="ltr">${item.packet}</small></span>
      </button></li>`).join('')}</ol>
  </section>`;
}

function inspector(fields, layer) {
  const field = fields[activeField];
  return `<section class="inspector panel">
    <div class="inspection-heading">
      <div><h2>${l('inspector')}</h2><p>${l('layer')} ${layer.id} · ${l('sample')}</p></div>
      <span class="panel-icon">${icon('brackets')}</span>
    </div>
    <div class="fields">${fields.map((item, index) =>
      `<button type="button" class="field" data-field="${index}" ${pressed(index === activeField)} ${focusKey(`field-${index}`)}>
        <span class="state-dot ${item.status}"></span><bdi>${item.label}</bdi><code dir="ltr">${item.value}</code>
      </button>`).join('')}</div>
    <p class="field-detail"><span class="state-label ${field.status}">${l(field.status)}</span> ${t(field.detail)}</p>
  </section>`;
}

function traceFor(scenario) {
  if (packetTraces.has(scenario)) return packetTraces.get(scenario);
  const trace = { status: secure() ? 'loading' : 'unavailable' };
  packetTraces.set(scenario, trace);
  if (trace.status === 'loading') {
    void buildPacketTrace(scenario).then((frames) => {
      trace.frames = frames;
      trace.status = 'ready';
    }, () => {
      trace.status = 'failed';
    }).finally(() => {
      if (route.page === 'map' && route.scenario.id === scenario) render();
    });
  }
  return trace;
}

function activePacketFrame() {
  const stage = packetStage(route.scenario.id, route.step.id);
  return packetTraces.get(route.scenario.id)?.frames?.[stage === 'relay' ? 'wire' : stage];
}

function mapPage() {
  const { scenario, layer, step } = route;
  const fields = fieldsForLayer(step, layer.id);
  const stage = packetStage(scenario.id, step.id);
  const trace = traceFor(scenario.id);
  const frame = activePacketFrame();
  const showLayerFields = !stage || layer.id === 1 || layer.id === 4;
  const part = frame && !showLayerFields ? selectedPacketPart(frame, packetOffset) : null;
  const field = part ? {
    label: part.name,
    preview: hex(part.bytes.slice(0, 6)) + (part.bytes.length > 6 ? ' …' : ''),
    status: { plain: 'endpoint', encrypted: 'protected' }[part.kind] ?? 'visible',
  } : fields[activeField];
  return `<div class="page-intro">
      <h1 tabindex="-1">${l('intro')}</h1><p>${l('introDescription')}</p>
    </div>
    <div class="workspace">
      ${layerList(layer)}
      <div class="workbench">
        <div class="scenario-header"><h2>${l('scenarios')}</h2></div>
        <div class="scenarios" role="group" aria-label="${l('scenarios')}">
          ${scenarios.map((item) => `<a href="${mapUrl(item)}" class="scenario" ${item === scenario ? 'aria-current="true"' : ''} ${focusKey(`scenario-${item.id}`)}>
            <span class="scenario-name" dir="ltr">${item.label}</span><span class="scenario-subtitle">${t(item.subtitle)}</span>
          </a>`).join('')}
        </div>
        <section class="simulation panel" aria-label="${t(scenario.title)}" aria-description="${t(scenario.intro)}">
          <div class="simulation-heading">
            <div>
              <div class="protocol-label"><bdi>${scenario.label}</bdi><span>${l('simulation')}</span></div>
              <h2>${t(scenario.title)}</h2>
            </div>
            <div class="simulation-controls">
              <div class="view-switch" role="group" aria-label="${l('visualization')}">
                ${['network', 'sequence'].map((view) => `<button type="button" data-view="${view}" ${pressed(view === networkView)} ${focusKey(`view-${view}`)}>${l(view)}</button>`).join('')}
              </div>
              ${playerControls(scenario, step)}
            </div>
          </div>
          ${networkView === 'network' ? networkDiagram(scenario, step, field) : sequenceDiagram(scenario, step, field)}
          <div class="sim-caption">
            <p><strong>${t(step.title)}</strong> ${t(step.description)}</p>
            <button type="button" class="secondary-button" data-packet-jump ${focusKey('packet-jump')}>${icon('brackets')} ${l('inspectBytes')}</button>
          </div>
        </section>
        ${messageFlow(scenario, step)}
        ${renderPacketInspector(scenario.id, stage, trace, packetOffset, language, t, esc)}
        <div class="detail-grid">
          <section class="current-step panel">
            <div class="inspection-heading"><h2>${l('protectionDetails')}</h2><span class="panel-icon">${icon('lock')}</span></div>
            <dl class="boundary-list">
              <div><dt>${l('boundary')}</dt><dd>${t(scenario.scope)}</dd></div>
              <div><dt>${l('readers')}</dt><dd>${t(scenario.readers)}</dd></div>
              <div><dt>${l('metadata')}</dt><dd>${t(scenario.metadata)}</dd></div>
            </dl>
            <a class="inline-link" href="${lessonUrl(scenario.lesson)}">${l('related')}</a>
          </section>
          ${showLayerFields ? inspector(fields, layer) : ''}
        </div>
      </div>
    </div>`;
}

function quizBlock(quiz, key, title) {
  const saved = answers[key];
  return `<section class="quiz panel">
    <h2>${title}</h2><p class="quiz-question">${t(quiz.prompt)}</p>
    <div class="quiz-options" role="group" aria-label="${title}">
      ${quiz.options.map((option, index) => `<button type="button" class="quiz-option" data-answer="${index}" data-question="${key}" ${pressed(saved === index)} ${focusKey(`answer-${key}-${index}`)}>
        <span class="option-dot"></span><span>${t(option.label)}</span>
      </button>`).join('')}
    </div>
    ${quiz.options[saved] ? `<p class="feedback ${saved === quiz.correct ? 'correct' : 'retry'}"><strong>${l(saved === quiz.correct ? 'correct' : 'reconsider')}</strong> ${t(quiz.options[saved].feedback)}</p>` : ''}
  </section>`;
}

function progressMark(answered) {
  return answered ? `<span class="completion">${icon('check')}${l('done')}</span>` : '';
}

function cardList(items, card) {
  return `<ul class="catalog-grid">${items.map((item, index) => `<li>${card(item, index)}</li>`).join('')}</ul>`;
}

function coursePage() {
  return `<div class="page-intro"><h1 tabindex="-1">${l('syllabus')}</h1><p>${l('syllabusDescription')}</p></div>
    ${cardList(lessons, (item, index) => `<a class="catalog-card panel" href="${lessonUrl(item.id)}">
      <div class="card-meta"><span class="card-index" dir="ltr">${number(index + 1)}</span>${progressMark(answers[`lesson:${item.id}`] === item.quiz.correct)}</div>
      <h2>${t(item.title)}</h2><p>${t(item.objective)}</p><bdi class="card-term">${item.term}</bdi>
    </a>`)}
    <section class="recap-section">
      <h2>${l('recaps')}</h2>
      ${recaps.map((item) => `<article class="panel recap-card"><h3>${t(item.title)}</h3><p>${t(item.objective)}</p>
        <div class="related-links">${item.links.map((id) => `<a href="${lessonUrl(id)}">${t(findLesson(id).title)}</a>`).join('')}
          <a href="${labUrl(item.lab)}">${l('practice')}</a></div></article>`).join('')}
      ${rawReference(l('sourceReview'), rawUrl('סיכומי שיעורים.html'))}
    </section>`;
}

function sourceFor(lesson) {
  const [index, name, slides] = lesson.source;
  const folder = encodeURIComponent(`${number(index)} ${name}`);
  const href = `../Raw/${folder}/${encodeURIComponent(name)}.html#slide-${slides.split('–')[0]}`;
  return rawReference(`${l('source')} · ${l('lecture')} ${index} · ${l('slides')} <bdi>${slides}</bdi>`, href);
}

function lessonPage() {
  const { lesson } = route;
  const index = lessons.indexOf(lesson);
  const speaker = speakerLessons[lesson.id];
  const scenario = findScenario(lesson.scenario);
  const related = labs.filter((lab) => lab.lessons.includes(lesson.id));
  return `<div class="reading">
    <a class="breadcrumb" href="#lessons">${icon('chevron', 'directional previous')}${l('allLessons')}</a>
    <div class="page-intro lesson-intro"><span class="protocol-label"><bdi>${lesson.term}</bdi></span>
      <h1 tabindex="-1">${t(lesson.title)}</h1><p>${t(speaker.intro)}</p>
    </div>
    <div class="objective"><strong>${l('objective')}</strong><p>${t(lesson.objective)}</p></div>
    <div class="concepts">
      ${speaker.topics.map((topic) => `<section class="panel concept">
        <h2>${t(topic.title)}</h2><p>${t(topic.text)}</p>
        <p class="speaker-reference">${l('speakerNotes')} <bdi>${topic.notes}</bdi></p>
      </section>`).join('')}
    </div>
    ${demoBlock(lesson)}
    ${quizBlock(lesson.quiz, `lesson:${lesson.id}`, l('quiz'))}
    <div class="lesson-links"><a class="inline-link" href="${mapUrl(scenario, scenario.steps[0], lesson.layer)}">${l('seeLayer')}</a>
      ${sourceFor(lesson)}
      ${related.map((lab) => `<a class="inline-link" href="${labUrl(lab.id)}">${l('practice')} · ${t(lab.title)}</a>`).join('')}
    </div>
    <nav class="lesson-navigation" aria-label="${l('course')}">
      ${lessons[index - 1] ? `<a href="${lessonUrl(lessons[index - 1].id)}">${icon('chevron', 'directional previous')}${t(lessons[index - 1].title)}</a>` : '<span></span>'}
      ${lessons[index + 1] ? `<a href="${lessonUrl(lessons[index + 1].id)}">${t(lessons[index + 1].title)}${icon('chevron', 'directional')}</a>` : `<a href="#labs">${l('allLabs')}${icon('chevron', 'directional')}</a>`}
    </nav>
  </div>`;
}

function labScore(lab) {
  return lab.questions.filter((quiz, index) => answers[`lab:${lab.id}:${index}`] === quiz.correct).length;
}

function labsPage() {
  return `<div class="page-intro"><h1 tabindex="-1">${l('labTitle')}</h1><p>${l('labDescription')}</p></div>
    ${cardList(labs, (lab) => `<a class="catalog-card panel" href="${labUrl(lab.id)}">
      <div class="card-meta"><span class="panel-icon">${icon('flask')}</span>${progressMark(labScore(lab) === lab.questions.length)}</div>
      <h2>${t(lab.title)}</h2><p>${t(lab.context)}</p>
      <small><bdi>${labScore(lab)} / ${lab.questions.length}</bdi> ${l('labProgress')}</small></a>`)}
    <p>${rawReference(l('sourceLab'), rawUrl('מעבדות לתרגול עצמי.html'))}</p>`;
}

function labPage() {
  const { lab } = route;
  return `<div class="reading">
    <a class="breadcrumb" href="#labs">${icon('chevron', 'directional previous')}${l('allLabs')}</a>
    <div class="page-intro"><h1 tabindex="-1">${t(lab.title)}</h1><p>${t(lab.context)}</p></div>
    <div class="lab-score"><span>${l('labProgress')}</span><strong dir="ltr">${labScore(lab)} / ${lab.questions.length}</strong></div>
    ${lab.questions.map((quiz, index) => quizBlock(quiz, `lab:${lab.id}:${index}`, `${l('exercise')} ${index + 1}`)).join('')}
    <div class="lesson-links">${lab.lessons.map((id) => `<a class="inline-link" href="${lessonUrl(id)}">${t(findLesson(id).title)}</a>`).join('')}
      ${rawReference(l('sourceLab'), rawUrl('מעבדות לתרגול עצמי.html'))}
    </div>
  </div>`;
}

function demoState(lesson) {
  if (!draftByLesson.has(lesson.id)) {
    draftByLesson.set(lesson.id, {
      messages: {},
      operation: null,
      pending: false,
      result: null,
    });
  }
  return draftByLesson.get(lesson.id);
}

function draftMessage(draft, field) {
  const defaults = field === 'original' ? labels.sampleMessage : b('רשומה מוכנה!', 'Record ready!');
  return draft.messages[field] ?? tr(defaults);
}

function cryptographicDemo(lesson, kind = lesson.demo) {
  const draft = demoState(lesson);
  const aes = kind === 'aes';
  const hash = kind === 'hash';
  const main = aes ? 'encrypt' : hash ? 'hash' : 'sign';
  const options = aes ? ['decrypt', 'tamper'] : hash ? [] : ['verify', 'verifyEdited'];
  const title = aes ? 'AES-GCM' : hash ? 'SHA-256' : 'ECDSA P-256';
  const input = (field, label) => `<label>${l(label)}<input id="demo-${field}" data-demo-input="${field}" type="text" dir="auto" maxlength="180" ${draft.pending ? 'readonly' : ''} value="${esc(draftMessage(draft, field))}"></label>`;
  const action = (key, shouldDisable = false) => `<button class="${key === main ? 'play-button' : 'secondary-button'}" type="button" data-crypto="${key}" ${focusKey(`crypto-${key}`)} ${(draft.pending || shouldDisable) ? 'aria-disabled="true"' : ''}>${l(key)}</button>`;
  return `<section class="panel demo">
    <div class="demo-heading"><h2><bdi>${title}</bdi></h2><span class="protocol-label">${l('live')}</span></div>
    <p>${l(aes ? 'aesIntro' : hash ? 'hashIntro' : 'signatureIntro')}</p>
    ${secure() ? `<div class="demo-inputs">${input('original', hash ? 'original' : 'message')}${aes ? '' : input('revised', 'revised')}</div>
      <div class="demo-actions">${action(main)}${options.map((key) => action(key, !draft.operation)).join('')}</div>
      ${draft.pending ? `<p class="demo-status">${l('changing')}</p>` : ''}
      ${draft.result ? `<div class="demo-output" aria-label="${l('demo')}">
        <p class="demo-status ${draft.result.negative ? 'retry' : 'correct'}">${draft.result.bits === undefined ? l(draft.result.label) : `${draft.result.bits} ${l('changedBits')}`}</p>
        ${(draft.result.values || []).map(([key, value]) => `<div class="output-row"><span>${labels[key] ? l(key) : esc(key)}</span><code dir="${key === 'plaintext' ? 'auto' : 'ltr'}">${esc(value)}</code></div>`).join('')}
      </div>` : ''}` : `<p class="feedback retry">${l('unsupported')}</p>`}
  </section>`;
}

function guideOptions(items, index, renderLabel) {
  return `<div class="demo-actions">${items.map((item, i) => `<button class="secondary-button" type="button" data-guide="${i}" ${pressed(i === index)} ${focusKey(`demo-guide-${i}`)}>${renderLabel(item)}</button>`).join('')}</div>`;
}

const keyMode = () => route.page === 'simulator' ? route.mode : lessonKeyMode;

function simulatorPage() {
  const mode = keyMode();
  return `<div class="reading">
    <div class="page-intro"><h1 tabindex="-1">${esc(keySimulatorTitle(language))}</h1><p>${esc(keySimulatorIntro(language))}</p></div>
    ${renderKeySimulator(language, mode, keyExamples[mode], esc)}
  </div>`;
}

function demoBlock(lesson) {
  const key = lesson.demo;
  const index = selection.get(lesson.id) || 0;
  if (key === 'aes' || key === 'hash' || key === 'signature') return cryptographicDemo(lesson);
  if (key === 'exchange') return renderKeySimulator(language, lessonKeyMode, keyExamples[lessonKeyMode], esc, true);
  if (key === 'boundary') {
    const current = scenarios[index];
    return `<section class="panel demo">
      <h2>${l('boundary')}</h2>
      ${guideOptions(scenarios, index, (scenario) => `<bdi>${scenario.label}</bdi>`)}
      <dl class="boundary-list"><div><dt>${l('boundary')}</dt><dd>${t(current.scope)}</dd></div>
      <div><dt>${l('readers')}</dt><dd>${t(current.readers)}</dd></div>
      <div><dt>${l('metadata')}</dt><dd>${t(current.metadata)}</dd></div></dl>
      <a class="inline-link" href="${mapUrl(current)}">${l('seeLayer')}</a>
    </section>`;
  }
  if (key === 'blocks') {
    const styles = [b('בלוקים ב־ECB', 'ECB blocks'), b('בלוקים עם זרם משתנה', 'Blocks with a varying stream')];
    const cells = index === 0 ? ['2e', 'a8', '2e', 'a8'] : ['2e', 'a8', 'f1', '7c'];
    return `<section class="panel demo">
      <h2>${t(b('איך דפוס חומק דרך ההצפנה', 'How patterns survive encryption'))}</h2>
      <p>${t(b('שתי סדרות זהות של בלוקים גלויים. החליפו מצב כדי לבדוק אם הדפוס נשמר במוצפן.', 'Two identical pairs of plaintext blocks. Switch modes to see whether the pattern survives in ciphertext.'))}</p>
      ${guideOptions(styles, index, t)}
      <div class="block-rows"><span>${l('plaintext')}</span><div class="block-sample" dir="ltr">${['A', 'B', 'A', 'B'].map((cell) => `<code data-tone="${cell}">${cell}</code>`).join('')}</div>
      <span>${l('ciphertext')}</span><div class="block-sample" dir="ltr">${cells.map((cell) => `<code data-tone="${cell}">${cell}</code>`).join('')}</div></div>
      <p>${t(index === 0 ? b('זוגות זהים נשארים זהים במוצפן. הבתים בתרשים להמחשה.', 'Equal pairs stay equal in ciphertext. The bytes shown here are illustrative.') : b('כשחלק אחר של הזרם משמש לכל בלוק, דפוס החזרה נעלם בדוגמה. GCM מוסיף גם תג אימות.', 'When each block uses a different part of the stream, the repeating pattern disappears in this example. GCM also adds an authentication tag.'))}</p>
      <a class="inline-link" href="#lesson/hybrid">${t(b('בדקו הצפנת AES-GCM בדפדפן', 'Try AES-GCM in the browser'))}</a>
    </section>`;
  }
  const guide = guidedDemos[key];
  if (!guide) return '';
  const selected = guide.states[index];
  return `<section class="panel demo"><h2>${t(guide.title)}</h2><p>${t(guide.intro)}</p>
    ${guideOptions(guide.states, index, (item) => t(item.title))}
    <code class="demo-value" dir="ltr">${esc(selected.value)}</code><p>${t(selected.text)}</p>
  </section>`;
}

function render({ focus = true, top = false } = {}) {
  const before = document.activeElement;
  const openTraces = Array.from(app.querySelectorAll('[data-key-trace][open]'), (trace) => trace.id);
  const focusedKey = focus ? before?.dataset?.focus : undefined;
  const focusedInput = focus ? before?.dataset?.demoInput : undefined;
  const caret = focusedInput ? [before.selectionStart, before.selectionEnd] : null;
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
  const views = { map: mapPage, lessons: coursePage, lesson: lessonPage, labs: labsPage, lab: labPage, simulator: simulatorPage };
  const content = views[route.page]?.() ?? `<div class="page-intro"><h1 tabindex="-1">${l('notFound')}</h1><p><a class="inline-link" href="#map">${l('map')}</a></p></div>`;
  app.innerHTML = `${header()}<main class="shell" id="main-content" tabindex="-1">${content}</main><footer class="footer">${l('footer')}</footer>`;
  const diagram = app.querySelector('.diagram');
  const paintScene = connectNetworkScene(diagram);
  const phaseIndicator = app.querySelector('.step-button[aria-pressed="true"]');
  const sequence = app.querySelector('.sequence-row[aria-pressed="true"]');
  paintNetwork = (progress, reduced, state) => {
    paintScene?.(progress, reduced);
    if (diagram && diagram.dataset.motion !== state) diagram.dataset.motion = state;
    const percentage = `${(reduced ? Number(progress >= 1) : progress) * 100}%`;
    phaseIndicator?.style.setProperty('--phase-progress', percentage);
    sequence?.style.setProperty('--phase-progress', percentage);
  };
  paintPlayback();
  for (const id of openTraces) {
    const trace = document.getElementById(id);
    if (trace) trace.open = true;
  }
  if (top) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  } else if (focusedKey) {
    app.querySelector(`[data-focus="${CSS.escape(focusedKey)}"]`)?.focus({ preventScroll: true });
  } else if (focusedInput) {
    const input = app.querySelector(`[data-demo-input="${focusedInput}"]`);
    input?.focus({ preventScroll: true });
    if (caret) input?.setSelectionRange(...caret);
  }
}

function navigate(url, { replace = false, keepPlaying = false } = {}) {
  const previous = route;
  if (!keepPlaying) stopPlayback();
  playback.progress = 0;
  playback.previousTime = null;
  if (location.hash !== url) {
    if (replace) history.replaceState(null, '', url);
    else history.pushState(null, '', url);
  }
  currentUrl = location.href;
  route = getRoute();
  if (previous.scenario !== route.scenario || previous.step !== route.step) packetOffset = null;
  if (previous.scenario !== route.scenario || previous.step !== route.step || previous.layer !== route.layer) activeField = 0;
  const pageChange = previous.page !== route.page || previous.lesson !== route.lesson || previous.lab !== route.lab;
  if (pageChange) mobileMapOpen = false;
  render({ top: pageChange });
  if (route.page === 'map' && previous.step !== route.step) announce.textContent = tr(route.step.title);
}

function historyChanged() {
  if (location.href !== currentUrl) navigate(location.hash, { replace: true });
}

function playing() {
  return playback.frame !== null;
}

function paintPlayback() {
  const { progress, auto } = playback;
  const state = playing() ? (auto ? 'playing' : 'preview') : progress >= 1 ? 'arrived' : progress > 0 ? 'paused' : 'ready';
  paintNetwork?.(progress, reducedMotion.matches, state);
}

function stopPlayback() {
  if (playing()) cancelAnimationFrame(playback.frame);
  playback.frame = null;
  playback.auto = false;
  playback.previousTime = null;
}

function tickPlayback(time) {
  const elapsed = playback.previousTime === null ? 0 : Math.min(time - playback.previousTime, 80);
  playback.previousTime = time;
  playback.progress = Math.min(playback.progress + elapsed * playback.rate / stepDuration, 1);
  paintPlayback();
  if (playback.progress >= 1) {
    const { scenario, step } = route;
    const next = scenario.steps[scenario.steps.indexOf(step) + 1];
    if (!playback.auto || !next) {
      stopPlayback();
      render();
      return;
    }
    navigate(mapUrl(scenario, next, route.layer.id), { replace: true, keepPlaying: true });
  }
  playback.frame = requestAnimationFrame(tickPlayback);
}

function startPlayback(auto) {
  if (playback.progress >= 1) playback.progress = 0;
  playback.auto = auto;
  playback.previousTime = null;
  playback.frame = requestAnimationFrame(tickPlayback);
  render();
}

function showPhase(step, animate = true) {
  if (!step) return;
  const { scenario, layer } = route;
  navigate(mapUrl(scenario, step, layer.id));
  if (!animate) return;
  if (reducedMotion.matches) {
    playback.progress = 1;
    paintPlayback();
  } else startPlayback(false);
}

function timelineControl(action) {
  const { scenario, step } = route;
  const index = scenario.steps.indexOf(step);
  if (action === 'play') {
    if (playing()) {
      stopPlayback();
      render();
      return;
    }
    if (index === scenario.steps.length - 1 && playback.progress >= 1) showPhase(scenario.steps[0], false);
    startPlayback(true);
    return;
  }
  const next = { prev: index - 1, next: index + 1, reset: 0 }[action];
  showPhase(scenario.steps[next], action !== 'reset');
}

const bitCount = Array.from({ length: 256 }, (_, byte) => byte.toString(2).replace(/0/g, '').length);

async function handleCrypto(action) {
  const lesson = route.lesson;
  const draft = demoState(lesson);
  if (!secure() || draft.pending) return;
  const original = draftMessage(draft, 'original');
  const edited = draftMessage(draft, 'revised');
  draft.pending = true;
  draft.result = null;
  render();

  try {
    if (action === 'hash') {
      const [first, second] = await Promise.all([sha256(original), sha256(edited)]);
      const bits = first.reduce((total, byte, index) => total + bitCount[byte ^ second[index]], 0);
      draft.result = { bits, values: [['original', hex(first)], ['revised', hex(second)]] };
    }
    if (action === 'encrypt') {
      draft.operation = await encrypt(original);
      const { nonce, ciphertext } = draft.operation;
      draft.result = { label: 'encrypted', values: [['Nonce', hex(nonce)], ['ciphertext', hex(ciphertext.slice(0, -16))], ['tag', hex(ciphertext.slice(-16))]] };
    }
    if (action === 'decrypt' && draft.operation) {
      const plaintext = await decrypt(draft.operation);
      draft.result = { label: 'decrypted', values: [['plaintext', plaintext]] };
    }
    if (action === 'tamper' && draft.operation) {
      const ciphertext = flipFirstByte(draft.operation.ciphertext);
      try {
        await decrypt({ ...draft.operation, ciphertext });
        draft.result = { label: 'demoError', negative: true };
      } catch (error) {
        if (error.name !== 'OperationError') throw error;
        draft.result = { label: 'tampered', negative: true, values: [['ciphertext', hex(ciphertext.slice(0, -16))], ['tag', hex(ciphertext.slice(-16))]] };
      }
    }
    if (action === 'sign') {
      draft.operation = await sign(original);
      draft.result = { label: 'signed', values: [['signature', hex(draft.operation.signature)]] };
    }
    if ((action === 'verify' || action === 'verifyEdited') && draft.operation) {
      const valid = await verify(action === 'verify' ? original : edited, draft.operation);
      draft.result = { label: valid ? 'verified' : 'invalid', negative: !valid };
    }
  } catch {
    draft.result = { label: 'demoError', negative: true };
  } finally {
    draft.pending = false;
    if (route.lesson === lesson) {
      render();
      if (draft.result) announce.textContent = draft.result.bits === undefined
        ? l(draft.result.label)
        : `${draft.result.bits} ${l('changedBits')}`;
    }
  }
}

app.addEventListener('change', (event) => {
  const select = event.target;
  if ('speed' in select.dataset) {
    playback.rate = Number(select.value);
    return;
  }
  if (!('keyExample' in select.dataset)) return;
  const mode = keyMode();
  keyExamples[mode] = keyExample(mode, select.selectedIndex);
  render();
});

app.addEventListener('submit', (event) => {
  if (!('keyForm' in event.target.dataset)) return;
  event.preventDefault();
  const state = keyExamples[keyMode()];
  const form = new FormData(event.target);
  state.fields = state.fields.map((_, index) => form.get(`value-${index}`));
  state.submitted = [...state.fields];
  render();
  announce.textContent = keyFeedback(language, Boolean(app.querySelector('[data-key-error]')));
});

app.addEventListener('input', (event) => {
  const keyInput = event.target.dataset.keyInput;
  if (keyInput !== undefined) {
    keyExamples[keyMode()].fields[Number(keyInput)] = event.target.value;
    return;
  }
  const field = event.target.dataset.demoInput;
  if (!field || !route.lesson) return;
  const draft = demoState(route.lesson);
  draft.messages[field] = event.target.value;
  if (draft.result || (field === 'original' && draft.operation)) {
    if (field === 'original') draft.operation = null;
    draft.result = null;
    render();
  }
});

function selectPacketByte(offset, focus = false) {
  packetOffset = offset;
  render();
  if (focus) app.querySelector(`[data-packet-byte="${offset}"]`)?.focus({ preventScroll: true });
}

app.addEventListener('keydown', (event) => {
  const cell = event.target.closest('[data-packet-byte]');
  if (!cell) return;
  const grid = cell.closest('[data-byte-grid]');
  const columns = Number(getComputedStyle(grid).getPropertyValue('--byte-columns'));
  const offsets = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns };
  const limit = activePacketFrame().length - 1;
  const offset = event.key === 'Home' ? 0 : event.key === 'End' ? limit : Number(cell.dataset.packetByte) + offsets[event.key];
  if (!Number.isFinite(offset)) return;
  event.preventDefault();
  selectPacketByte(Math.max(0, Math.min(limit, offset)), true);
});

app.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    const href = link.getAttribute('href');
    if (href === '#main-content') app.querySelector('main').focus();
    else navigate(href);
    return;
  }
  const button = event.target.closest('button');
  if (!button || button.getAttribute('aria-disabled') === 'true') return;
  const data = button.dataset;
  if (data.language && data.language !== language) {
    if (route.lesson && draftByLesson.has(route.lesson.id)) {
      const draft = demoState(route.lesson);
      if (draft.operation || draft.pending) draft.messages.original = draftMessage(draft, 'original');
      if (draft.result || draft.pending) draft.messages.revised = draftMessage(draft, 'revised');
    }
    language = data.language;
    writePreference('language', language);
    render();
  }
  if (data.keyMode) {
    if (route.page === 'simulator') navigate(data.keyMode === 'rsa' ? '#simulator/rsa' : '#simulator');
    else {
      lessonKeyMode = data.keyMode;
      render();
    }
  }
  if ('mapDisclosure' in data) {
    mobileMapOpen = !mobileMapOpen;
    render();
  }
  if (data.view) {
    networkView = data.view;
    render();
  }
  if ('packetJump' in data) {
    const { scenario, step } = route;
    if (!packetStage(scenario.id, step.id)) showPhase(scenario.steps.find((item) => item.id === packetSteps[scenario.id].before), false);
    app.querySelector('#packet-inspector').focus();
  }
  if (data.packetByte !== undefined) selectPacketByte(Number(data.packetByte));
  if (data.packetField !== undefined) selectPacketByte(Number(data.packetField));
  if (data.phase) showPhase(route.scenario.steps.find((step) => step.id === data.phase));
  if (data.control) timelineControl(data.control);
  if (data.field !== undefined) {
    activeField = Number(data.field);
    render();
    announce.textContent = tr(fieldsForLayer(route.step, route.layer.id)[activeField].detail);
  }
  if (data.guide !== undefined) {
    selection.set(route.lesson.id, Number(data.guide));
    render();
  }
  if (data.answer !== undefined) {
    const index = Number(data.answer);
    const quiz = route.lesson?.quiz ?? route.lab.questions[Number(data.question.split(':').at(-1))];
    const option = quiz.options[index];
    if (!option) return;
    answers[data.question] = index;
    writePreference('answers', JSON.stringify(answers));
    render();
    announce.textContent = tr(option.feedback);
  }
  if (data.crypto) void handleCrypto(data.crypto);
});

reducedMotion.addEventListener('change', paintPlayback);
addEventListener('popstate', historyChanged);
addEventListener('hashchange', historyChanged);
route = getRoute();
render({ focus: false });
