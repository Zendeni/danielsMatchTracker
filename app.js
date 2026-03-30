const STORAGE_KEY = "daniel-match-tracker-v2";

const translations = {
  es: {
    appTitle: "Partido de Daniel",
    appSubtitle: "Registro rápido de eventos para seguir lo que hace Daniel durante el partido.",
    languageLabel: "Idioma",
    sideLabel: "Lado del evento",
    home: "Daniel / su equipo",
    away: "Rival",
    customEventTitle: "Crear botón de evento",
    newEventNameLabel: "Nombre del evento",
    newEventHintLabel: "Nota corta",
    newEventNamePlaceholder: "Ejemplo: Casi marca",
    newEventHintPlaceholder: "Ejemplo: Gran ocasión de Daniel",
    newEventAddsScoreText: "Suma al marcador",
    addEventBtn: "Añadir botón",
    customEventNote: "Todo se guarda automáticamente, incluso si la página se recarga por accidente.",
    recordTitle: "Eventos de Daniel",
    eventCountLabel: "Botones",
    emptyStateTitle: "Todavía no hay botones",
    emptyStateText: "Crea arriba botones como “Casi marca”, “Buen pase”, “Recuperación”, “Tiro”, “Asistencia” o cualquier evento que el abuelo quiera recordar.",
    undoBtn: "Deshacer último",
    resetBtn: "Reiniciar partido",
    summaryTitle: "Resumen rápido",
    scoreTitle: "Marcador",
    logTitle: "Registro",
    delete: "Eliminar",
    noEvents: "Todavía no hay eventos registrados.",
    savedAt: "guardado a las",
    confirmReset: "¿Reiniciar todos los conteos y el registro?",
    confirmDeleteEvent: "¿Eliminar este botón de evento?",
    enterEventName: "Primero escribe un nombre para el evento.",
    customEventDefaultHint: "Evento personalizado",
    quickInfoEmpty: "Sin eventos todavía.",
    quickInfoPrefix: "Último evento:",
    logTeamSeparator: "·"
  },
  en: {
    appTitle: "Daniel's Match",
    appSubtitle: "Fast event tracker to follow what Daniel does during the match.",
    languageLabel: "Language",
    sideLabel: "Event side",
    home: "Daniel / his team",
    away: "Opponent",
    customEventTitle: "Create event button",
    newEventNameLabel: "Event name",
    newEventHintLabel: "Short note",
    newEventNamePlaceholder: "Example: Almost scored",
    newEventHintPlaceholder: "Example: Great chance by Daniel",
    newEventAddsScoreText: "Adds to score",
    addEventBtn: "Add button",
    customEventNote: "Everything is saved automatically, even if the page is refreshed by accident.",
    recordTitle: "Daniel's events",
    eventCountLabel: "Buttons",
    emptyStateTitle: "No buttons yet",
    emptyStateText: "Create buttons above like “Almost scored”, “Good pass”, “Recovery”, “Shot”, “Assist”, or any event the grandfather wants to remember.",
    undoBtn: "Undo last",
    resetBtn: "Reset match",
    summaryTitle: "Quick summary",
    scoreTitle: "Score",
    logTitle: "Log",
    delete: "Delete",
    noEvents: "No events recorded yet.",
    savedAt: "saved at",
    confirmReset: "Reset all counts and the log?",
    confirmDeleteEvent: "Delete this event button?",
    enterEventName: "Enter an event name first.",
    customEventDefaultHint: "Custom event",
    quickInfoEmpty: "No events yet.",
    quickInfoPrefix: "Last event:",
    logTeamSeparator: "·"
  }
};

const languageSelect = document.getElementById("languageSelect");
const teamSelect = document.getElementById("teamSelect");

const homeNameDisplay = document.getElementById("homeNameDisplay");
const awayNameDisplay = document.getElementById("awayNameDisplay");
const homeScoreEl = document.getElementById("homeScore");
const awayScoreEl = document.getElementById("awayScore");

const eventGrid = document.getElementById("eventGrid");
const summaryGrid = document.getElementById("summaryGrid");
const logEl = document.getElementById("log");
const quickInfo = document.getElementById("quickInfo");

const newEventNameInput = document.getElementById("newEventName");
const newEventHintInput = document.getElementById("newEventHint");
const newEventAddsScoreInput = document.getElementById("newEventAddsScore");
const addEventBtn = document.getElementById("addEventBtn");
const emptyState = document.getElementById("emptyState");

const defaultState = {
  language: "es",
  minuteCounter: 1,
  home: { score: 0, counts: {} },
  away: { score: 0, counts: {} },
  log: [],
  eventDefinitions: []
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      home: { ...structuredClone(defaultState.home), ...(parsed.home || {}) },
      away: { ...structuredClone(defaultState.away), ...(parsed.away || {}) },
      log: Array.isArray(parsed.log) ? parsed.log : [],
      eventDefinitions: Array.isArray(parsed.eventDefinitions) ? parsed.eventDefinitions : []
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function t(key) {
  return translations[state.language][key] || key;
}

function getEventLabel(evt) {
  if (evt.customLabels) return evt.customLabels[state.language] || evt.customLabels.es || evt.key;
  return evt.key;
}

function getEventHint(evt) {
  if (evt.customHints) return evt.customHints[state.language] || evt.customHints.es || t("customEventDefaultHint");
  return t("customEventDefaultHint");
}

function getEventLabelForLanguage(evt, language) {
  if (evt.customLabels) return evt.customLabels[language] || evt.customLabels.es || evt.key;
  return evt.key;
}

function makeSafeKey(name) {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || `event_${Date.now()}`;
}

function syncCountsForEvents() {
  state.eventDefinitions.forEach((evt) => {
    if (!(evt.key in state.home.counts)) state.home.counts[evt.key] = 0;
    if (!(evt.key in state.away.counts)) state.away.counts[evt.key] = 0;
  });
}

function applyLanguage() {
  document.documentElement.lang = state.language;
  languageSelect.value = state.language;

  document.getElementById("appTitle").textContent = t("appTitle");
  document.getElementById("appSubtitle").textContent = t("appSubtitle");
  document.getElementById("languageLabel").textContent = t("languageLabel");
  document.getElementById("sideLabel").textContent = t("sideLabel");
  document.getElementById("sideHomeOption").textContent = t("home");
  document.getElementById("sideAwayOption").textContent = t("away");
  document.getElementById("customEventTitle").textContent = t("customEventTitle");
  document.getElementById("newEventNameLabel").textContent = t("newEventNameLabel");
  document.getElementById("newEventHintLabel").textContent = t("newEventHintLabel");
  document.getElementById("newEventAddsScoreText").textContent = t("newEventAddsScoreText");
  document.getElementById("addEventBtn").textContent = t("addEventBtn");
  document.getElementById("customEventNote").textContent = t("customEventNote");
  document.getElementById("recordTitle").textContent = t("recordTitle");
  document.getElementById("eventCountLabel").textContent = t("eventCountLabel");
  document.getElementById("emptyStateTitle").textContent = t("emptyStateTitle");
  document.getElementById("emptyStateText").textContent = t("emptyStateText");
  document.getElementById("undoBtn").textContent = t("undoBtn");
  document.getElementById("resetBtn").textContent = t("resetBtn");
  document.getElementById("summaryTitle").textContent = t("summaryTitle");
  document.getElementById("scoreTitle").textContent = t("scoreTitle");
  document.getElementById("logTitle").textContent = t("logTitle");

  newEventNameInput.placeholder = t("newEventNamePlaceholder");
  newEventHintInput.placeholder = t("newEventHintPlaceholder");
}

function addCustomEvent() {
  const eventName = newEventNameInput.value.trim();
  const eventHint = newEventHintInput.value.trim();
  const addsScore = newEventAddsScoreInput.checked;

  if (!eventName) {
    alert(t("enterEventName"));
    return;
  }

  let key = makeSafeKey(eventName);
  if (state.eventDefinitions.some((evt) => evt.key === key)) {
    key = `${key}_${Date.now()}`;
  }

  const newEvent = {
    key,
    affectsScore: addsScore,
    deletable: true,
    customLabels: {
      es: eventName,
      en: eventName
    },
    customHints: {
      es: eventHint || translations.es.customEventDefaultHint,
      en: eventHint || translations.en.customEventDefaultHint
    }
  };

  state.eventDefinitions.push(newEvent);
  state.home.counts[key] = 0;
  state.away.counts[key] = 0;

  newEventNameInput.value = "";
  newEventHintInput.value = "";
  newEventAddsScoreInput.checked = false;

  saveState();
  render();
}

function recordEvent(evt) {
  const side = teamSelect.value;
  const minute = state.minuteCounter;

  state[side].counts[evt.key] = (state[side].counts[evt.key] || 0) + 1;

  if (evt.affectsScore) {
    state[side].score += 1;
  }

  state.log.unshift({
    id: crypto.randomUUID(),
    minute,
    side,
    key: evt.key,
    labelSnapshot: {
      es: getEventLabelForLanguage(evt, "es"),
      en: getEventLabelForLanguage(evt, "en")
    },
    timestamp: new Date().toLocaleTimeString()
  });

  state.minuteCounter += 1;
  saveState();
  render();
}

function deleteEvent(key) {
  const evt = state.eventDefinitions.find((item) => item.key === key);
  if (!evt) return;

  if (!confirm(t("confirmDeleteEvent"))) return;

  const homeCount = state.home.counts[key] || 0;
  const awayCount = state.away.counts[key] || 0;

  if (evt.affectsScore) {
    state.home.score = Math.max(0, state.home.score - homeCount);
    state.away.score = Math.max(0, state.away.score - awayCount);
  }

  delete state.home.counts[key];
  delete state.away.counts[key];

  const index = state.eventDefinitions.findIndex((item) => item.key === key);
  if (index !== -1) state.eventDefinitions.splice(index, 1);

  state.log = state.log.filter((entry) => entry.key !== key);

  saveState();
  render();
}

function undoLast() {
  const last = state.log.shift();
  if (!last) return;

  const evt = state.eventDefinitions.find((e) => e.key === last.key);
  if (!evt) {
    saveState();
    render();
    return;
  }

  const side = last.side;

  state[side].counts[last.key] = Math.max(0, (state[side].counts[last.key] || 0) - 1);

  if (evt.affectsScore) {
    state[side].score = Math.max(0, state[side].score - 1);
  }

  state.minuteCounter = Math.max(1, state.minuteCounter - 1);

  saveState();
  render();
}

function resetMatch() {
  if (!confirm(t("confirmReset"))) return;

  state.home.score = 0;
  state.away.score = 0;
  state.log = [];
  state.minuteCounter = 1;

  Object.keys(state.home.counts).forEach((key) => { state.home.counts[key] = 0; });
  Object.keys(state.away.counts).forEach((key) => { state.away.counts[key] = 0; });

  saveState();
  render();
}

function renderButtons() {
  eventGrid.innerHTML = "";

  emptyState.style.display = state.eventDefinitions.length === 0 ? "block" : "none";
  document.getElementById("eventCountValue").textContent = String(state.eventDefinitions.length);

  state.eventDefinitions.forEach((evt) => {
    const totalCount = (state.home.counts[evt.key] || 0) + (state.away.counts[evt.key] || 0);

    const card = document.createElement("div");
    card.className = "event-card";

    const mainBtn = document.createElement("button");
    mainBtn.className = "event-main-btn";
    mainBtn.type = "button";
    mainBtn.innerHTML = `
      <strong>${getEventLabel(evt)}</strong>
      <span>${getEventHint(evt)}</span>
    `;
    mainBtn.addEventListener("click", () => recordEvent(evt));

    const actions = document.createElement("div");
    actions.className = "event-actions";

    const countBtn = document.createElement("button");
    countBtn.className = "mini-btn mini-count";
    countBtn.type = "button";
    countBtn.textContent = String(totalCount);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "mini-btn mini-delete";
    deleteBtn.type = "button";
    deleteBtn.textContent = t("delete");
    deleteBtn.addEventListener("click", () => deleteEvent(evt.key));

    actions.appendChild(countBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(mainBtn);
    card.appendChild(actions);

    eventGrid.appendChild(card);
  });
}

function renderScoreboard() {
  homeNameDisplay.textContent = t("home");
  awayNameDisplay.textContent = t("away");
  homeScoreEl.textContent = state.home.score;
  awayScoreEl.textContent = state.away.score;
}

function renderQuickInfo() {
  if (state.log.length === 0) {
    quickInfo.textContent = t("quickInfoEmpty");
    return;
  }

  const last = state.log[0];
  const label = last.labelSnapshot?.[state.language] || last.labelSnapshot?.es || last.key;
  const sideText = last.side === "home" ? t("home") : t("away");
  quickInfo.textContent = `${t("quickInfoPrefix")} ${label} (${sideText}) · ${last.minute}'`;
}

function renderSummary() {
  summaryGrid.innerHTML = "";

  if (state.eventDefinitions.length === 0) {
    const item = document.createElement("div");
    item.className = "summary-item";
    item.innerHTML = `
      <div class="label">${t("summaryTitle")}</div>
      <div class="value">0</div>
    `;
    summaryGrid.appendChild(item);
    return;
  }

  state.eventDefinitions.forEach((evt) => {
    const item = document.createElement("div");
    item.className = "summary-item";
    item.innerHTML = `
      <div class="label">${getEventLabel(evt)}</div>
      <div class="value">${state.home.counts[evt.key] || 0} - ${state.away.counts[evt.key] || 0}</div>
    `;
    summaryGrid.appendChild(item);
  });
}

function renderLog() {
  logEl.innerHTML = "";

  if (state.log.length === 0) {
    logEl.innerHTML = `<div class="log-meta">${t("noEvents")}</div>`;
    return;
  }

  state.log.forEach((entry) => {
    const div = document.createElement("div");
    div.className = "log-entry";

    const label = entry.labelSnapshot?.[state.language] || entry.labelSnapshot?.es || entry.key;
    const sideText = entry.side === "home" ? t("home") : t("away");

    div.innerHTML = `
      <div class="log-top">
        <span>${label}</span>
        <span>${entry.minute}'</span>
      </div>
      <div class="log-meta">${sideText} ${t("logTeamSeparator")} ${t("savedAt")} ${entry.timestamp}</div>
    `;

    logEl.appendChild(div);
  });
}

function render() {
  syncCountsForEvents();
  applyLanguage();
  renderButtons();
  renderQuickInfo();
  renderSummary();
  renderScoreboard();
  renderLog();
}

languageSelect.addEventListener("change", () => {
  state.language = languageSelect.value;
  saveState();
  render();
});

addEventBtn.addEventListener("click", addCustomEvent);

newEventNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addCustomEvent();
});

newEventHintInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addCustomEvent();
});

document.getElementById("undoBtn").addEventListener("click", undoLast);
document.getElementById("resetBtn").addEventListener("click", resetMatch);

syncCountsForEvents();
render();