"use strict";

const storageKey = "ptitpilot-demo-transmissions-v1";
const day = document.querySelector("#day");
const sectionSelect = document.querySelector("#active-section");
const sectionTitle = document.querySelector("#section-title");
const daySheet = document.querySelector(".day-sheet");
const sectionList = document.querySelector("#section-list");
const childSearch = document.querySelector("#child-search");
const searchEmpty = document.querySelector("#search-empty");
const sheetTitle = document.querySelector("#sheet-title");
const reviewed = document.querySelector("#reviewed");
const arrivalForm = document.querySelector("#arrival-form");
const arrivalEditor = document.querySelector("#arrival-editor");
const departureForm = document.querySelector("#departure-form");
const departureEditor = document.querySelector("#departure-editor");
const departureTime = departureForm.elements.namedItem("time");
const eventForm = document.querySelector("#event-form");
const eventEditor = document.querySelector("#event-editor");
const eventType = document.querySelector("#event-type");
const eventList = document.querySelector("#event-list");
const feedback = document.querySelector("#feedback");
const arrivalFeedback = document.querySelector("#arrival-feedback");
const eventFeedback = document.querySelector("#event-feedback");
const reviewFeedback = document.querySelector("#review-feedback");
const departureFeedback = document.querySelector("#departure-feedback");
const feedbackRegions = [feedback, arrivalFeedback, eventFeedback, reviewFeedback, departureFeedback];
const arrivalError = document.querySelector("#arrival-error");
const eventError = document.querySelector("#event-error");
const departureError = document.querySelector("#departure-error");
const cancelEdit = document.querySelector("#cancel-edit");
const category = {
  activity: { title: "Activité", note: "Activité et anecdote" },
  nap: { title: "Sieste", note: "Observation facultative" },
  meal: { title: "Repas", note: "Ce que l’enfant a mangé" },
  snack: { title: "Goûter", note: "Ce que l’enfant a mangé" },
  extra: { title: "Santé / infos supplémentaires", note: "Information à transmettre" }
};

let sheets = {};
let editingId = null;
let storedDataError = false;
let sectionId;
let roster;
let children = [];
let selectedChild;
let selectedDate;
let arrivalDraft = false;
let eventDraft = false;
let departureDraft = false;
let saving = false;

function readStorage() {
  const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
  if (typeof saved !== "object" || Array.isArray(saved)) {
    throw new Error("Format de stockage inattendu");
  }
  return saved;
}

try {
  sheets = readStorage();
} catch {
  storedDataError = true;
}

function sheetKey(child = selectedChild) {
  return `${child.id}/${selectedDate}`;
}

function readSheet(saved, key) {
  return saved[key] ?? { arrival: null, events: [], reviewed: false };
}

function currentSheet(child) {
  return readSheet(sheets, sheetKey(child));
}

function inform(message, target = feedback) {
  for (const region of feedbackRegions) {
    region.textContent = region === target ? message : "";
  }
}

async function save(update, target) {
  if (saving || !day.reportValidity()) return null;
  const key = sheetKey();
  saving = true;

  // Keep the storage read and write together when two tabs are open.
  function write() {
    const saved = readStorage();
    sheets = saved;
    const updatedSheet = update(readSheet(saved, key));
    if (!updatedSheet) return null;
    saved[key] = updatedSheet;
    localStorage.setItem(storageKey, JSON.stringify(saved));
    sheets = saved;
    storedDataError = false;
    return updatedSheet;
  }

  try {
    if (navigator.locks) return await navigator.locks.request(storageKey, write);
    return write();
  } catch {
    inform("L’enregistrement a échoué. Vérifiez que le navigateur autorise le stockage local, puis réessayez.", target);
    return null;
  } finally {
    saving = false;
  }
}

function clockText(time) {
  return time.replace(":", " h ");
}

function formValues(form) {
  return Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
}

function fillForm(form, values) {
  for (const [key, value] of Object.entries(values)) {
    const field = form.elements.namedItem(key);
    if (field) field.value = value;
  }
}

function sameFields(before, after) {
  if (!before) return false;
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].every((key) => (before[key] ?? "") === (after[key] ?? ""));
}

function clearFieldError(form, output) {
  form.querySelector('[aria-invalid="true"]')?.removeAttribute("aria-invalid");
  output.textContent = "";
}

function reportFieldError(field, output, message) {
  field.setAttribute("aria-invalid", "true");
  output.textContent = message;
  field.focus();
}

function protectUnsavedPage(event) {
  event.preventDefault();
  event.returnValue = true;
}

function updateExitGuard() {
  if (hasDraft()) {
    window.addEventListener("beforeunload", protectUnsavedPage);
  } else {
    window.removeEventListener("beforeunload", protectUnsavedPage);
  }
}

function hasDraft() {
  return arrivalDraft || eventDraft || departureDraft;
}

function renderDeparture(time) {
  document.querySelector("#departure-summary").textContent = time
    ? `Départ à ${clockText(time)}`
    : "Aucun départ renseigné.";
  document.querySelector("#departure-action").textContent = time ? "Modifier le départ" : "Noter le départ";
  departureTime.value = time ?? "";
  departureDraft = false;
  clearFieldError(departureForm, departureError);
  updateExitGuard();
}

function prefillDeparture() {
  if (!selectedChild || departureDraft) return;
  const now = new Date();
  departureTime.value = currentSheet().departure
    ?? (selectedDate === localDate(now) ? now.toTimeString().slice(0, 5) : "");
}

function renderArrival(arrival) {
  const summary = document.querySelector("#arrival-summary");
  document.querySelector("#arrival-action").textContent = arrival ? "Modifier l’accueil" : "Renseigner l’accueil";
  arrivalForm.reset();
  clearFieldError(arrivalForm, arrivalError);
  arrivalDraft = false;
  updateExitGuard();
  if (!arrival) {
    summary.textContent = "Aucun accueil renseigné.";
    return;
  }
  fillForm(arrivalForm, arrival);
  const meal = [
    arrival.meal,
    arrival.mealTime && clockText(arrival.mealTime),
    arrival.amount
  ].filter(Boolean).join(" · ");
  const lines = [
    `Arrivée à ${clockText(arrival.time)} · ${arrival.wellbeing}`,
    arrival.sleep && `Sommeil : ${arrival.sleep}`,
    meal && `Dernier repas : ${meal}`,
    arrival.detail
  ];
  summary.textContent = lines.filter(Boolean).join("\n");
}

function updateEventFields() {
  const isNap = eventType.value === "nap";
  const wake = eventForm.elements.namedItem("wake");
  const note = eventForm.elements.namedItem("note");
  document.querySelector("#event-time-label").textContent = isNap ? "Heure d’endormissement" : "Heure";
  document.querySelector("#event-note-label").textContent = category[eventType.value].note;
  document.querySelector("#wake-field").hidden = !isNap;
  wake.disabled = !isNap;
  wake.required = isNap;
  note.required = !isNap;
  clearFieldError(eventForm, eventError);
}

function resetEventEditor() {
  editingId = null;
  eventForm.reset();
  eventDraft = false;
  updateExitGuard();
  eventEditor.open = false;
  document.querySelector("#event-action").textContent = "Ajouter une transmission";
  cancelEdit.hidden = true;
  updateEventFields();
}

function openEvent(event) {
  if (saving || (eventDraft && !canDiscardDraft())) return;
  editingId = event.id;
  eventForm.reset();
  eventDraft = false;
  updateExitGuard();
  fillForm(eventForm, event);
  updateEventFields();
  document.querySelector("#event-action").textContent = "Modifier la transmission";
  cancelEdit.hidden = false;
  eventEditor.open = true;
  eventType.focus();
}

function renderEvents(events) {
  document.querySelector("#empty-events").hidden = events.length > 0;
  eventList.replaceChildren();
  for (const event of [...events].sort((a, b) => a.time.localeCompare(b.time))) {
    const item = document.createElement("li");
    item.className = "event-item";
    const body = document.createElement("div");
    const time = document.createElement("time");
    time.dateTime = event.time;
    time.textContent = clockText(event.time);
    body.append(time);
    if (event.wake) {
      const wake = document.createElement("time");
      wake.dateTime = event.wake;
      wake.textContent = clockText(event.wake);
      body.append(" – ", wake);
    }
    const title = document.createElement("h4");
    title.textContent = category[event.type].title;
    body.append(title);
    if (event.note) {
      const note = document.createElement("p");
      note.textContent = event.note;
      body.append(note);
    }
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "text-button";
    edit.textContent = "Modifier";
    edit.setAttribute("aria-label", `Modifier : ${title.textContent} à ${time.textContent}`);
    edit.addEventListener("click", () => openEvent(event));
    item.append(body, edit);
    eventList.append(item);
  }
}

function hasEntries(sheet) {
  return Boolean(sheet.arrival) || sheet.events.length > 0;
}

function canDiscardDraft() {
  return !saving && (!hasDraft() || window.confirm("Quitter cette saisie sans l’enregistrer ?"));
}

function openSheet(child, target) {
  if (saving) return;
  if (child !== selectedChild) {
    if (!canDiscardDraft()) return;
    selectedChild = child;
    showSheet();
  } else if (target === eventEditor && editingId) {
    if (eventDraft && !canDiscardDraft()) return;
    resetEventEditor();
  }
  if (target) {
    target.open = true;
    if (target === departureEditor) {
      prefillDeparture();
      departureTime.focus();
      return;
    }
    target.querySelector("summary").focus();
    return;
  }
  sheetTitle.focus();
}

function renderOverview() {
  const rows = [];
  const search = childSearch.value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  let reviewCount = 0;
  for (const child of children) {
    const sheet = currentSheet(child);
    if (sheet.reviewed) reviewCount += 1;
    const searchableName = child.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    if (!searchableName.includes(search)) continue;
    const row = document.createElement("li");
    row.className = "child-row";
    row.classList.toggle("is-selected", child === selectedChild);

    const header = document.createElement("div");
    header.className = "child-row-header";
    const initial = document.createElement("span");
    initial.className = "child-initial";
    initial.setAttribute("aria-hidden", "true");
    initial.textContent = child.name.slice(0, 1);
    const heading = document.createElement("h3");
    heading.textContent = child.name;
    const ageLabel = childAge(child.birthDate, selectedDate);
    if (ageLabel) {
      const age = document.createElement("span");
      age.className = "child-age";
      age.textContent = ageLabel;
      heading.append(" ", age);
    }
    const status = document.createElement("span");
    status.className = "child-status";
    status.classList.toggle("has-review", Boolean(sheet.reviewed));
    status.classList.toggle("needs-review", !sheet.reviewed && hasEntries(sheet));
    status.textContent = sheet.reviewed ? "Relue" : hasEntries(sheet) ? "À relire" : sheet.departure ? "Départ noté" : "Aucune saisie";
    header.append(initial, heading, status);

    const summary = document.createElement("dl");
    summary.className = "child-summary";
    const fields = [
      ["Accueil", sheet.arrival ? clockText(sheet.arrival.time) : "—"],
      ["Activité", sheet.events.filter((entry) => entry.type === "activity").length],
      ["Sieste", sheet.events.filter((entry) => entry.type === "nap").length],
      ["Repas", sheet.events.filter((entry) => entry.type === "meal").length],
      ["Goûter", sheet.events.filter((entry) => entry.type === "snack").length],
      ["Infos", sheet.events.filter((entry) => entry.type === "extra").length],
      ["Départ", sheet.departure ? clockText(sheet.departure) : "—"]
    ];
    for (const [label, value] of fields) {
      const field = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value || "—";
      const hasValue = Boolean(value) && value !== "—";
      field.classList.toggle("has-value", hasValue);
      if (!hasValue) description.setAttribute("aria-label", "Aucune saisie");
      field.append(term, description);
      summary.append(field);
    }

    const actions = document.createElement("div");
    actions.className = "child-actions";
    for (const [label, target] of [
      [sheet.arrival ? "Modifier l’accueil" : "Noter l’accueil", arrivalEditor],
      ["Ajouter une note", eventEditor],
      [sheet.departure ? "Modifier le départ" : "Noter le départ", departureEditor],
      ["Voir la fiche", null]
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "text-button";
      button.textContent = label;
      button.setAttribute("aria-label", `${label} pour ${child.name}`);
      if (!target && child === selectedChild) button.setAttribute("aria-current", "true");
      button.addEventListener("click", () => openSheet(child, target));
      actions.append(button);
    }
    row.append(header, summary, actions);
    rows.push(row);
  }
  document.querySelector("#review-count").textContent =
    `${reviewCount} fiche${reviewCount > 1 ? "s" : ""} relue${reviewCount > 1 ? "s" : ""} sur ${children.length}`;
  sectionList.replaceChildren(...rows);
  if (rows.length) searchEmpty.textContent = "";
  else searchEmpty.textContent = children.length
    ? "Aucun enfant ne correspond à ce prénom."
    : "Aucun enfant inscrit dans cette section.";
}

function renderReview(sheet) {
  reviewed.checked = Boolean(sheet.reviewed);
  reviewed.disabled = !hasEntries(sheet);
  renderOverview();
}

function showSheet() {
  daySheet.hidden = !selectedChild;
  if (!selectedChild) {
    arrivalDraft = false;
    departureDraft = false;
    resetEventEditor();
    renderOverview();
    return;
  }
  const date = new Date(`${selectedDate}T12:00:00`);
  sheetTitle.textContent = `Journée de ${selectedChild.name}`;
  const dateLabel = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long"
  }).format(date);
  document.querySelector("#sheet-date").textContent = dateLabel;
  for (const context of document.querySelectorAll("[data-entry-context]")) {
    context.textContent = `${selectedChild.name} · ${dateLabel}`;
  }
  const sheet = currentSheet();
  arrivalEditor.open = false;
  departureEditor.open = false;
  resetEventEditor();
  renderArrival(sheet.arrival);
  renderDeparture(sheet.departure);
  renderEvents(sheet.events);
  renderReview(sheet);
  inform(storedDataError ? "Les anciennes saisies de démonstration sont illisibles dans ce navigateur." : "");
}

arrivalForm.addEventListener("input", () => {
  arrivalDraft = true;
  clearFieldError(arrivalForm, arrivalError);
  updateExitGuard();
});
arrivalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const arrival = formValues(arrivalForm);
  if (arrival.wellbeing === "À préciser" && !arrival.detail) {
    reportFieldError(arrivalForm.elements.namedItem("detail"), arrivalError, "Précisez l’information à transmettre sur l’état général.");
    return;
  }
  let changed = false;
  let afterDeparture = false;
  const sheet = await save((previous) => {
    if (previous.departure && arrival.time > previous.departure) {
      afterDeparture = true;
      return null;
    }
    changed = !sameFields(previous.arrival, arrival);
    return changed ? { ...previous, arrival, reviewed: false } : previous;
  }, arrivalFeedback);
  if (afterDeparture) {
    reportFieldError(arrivalForm.elements.namedItem("time"), arrivalError, "L’arrivée doit être à la même heure que le départ ou avant.");
  }
  if (!sheet) return;
  renderArrival(arrival);
  if (!eventDraft) renderEvents(sheet.events);
  renderReview(sheet);
  arrivalEditor.open = false;
  arrivalEditor.querySelector("summary").focus();
  inform(changed ? "Accueil enregistré." : "Accueil inchangé.", arrivalFeedback);
});

departureEditor.addEventListener("toggle", () => {
  if (departureEditor.open) prefillDeparture();
});
departureForm.addEventListener("input", () => {
  departureDraft = true;
  clearFieldError(departureForm, departureError);
  updateExitGuard();
});
departureForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const time = departureTime.value;
  let beforeArrival = false;
  const sheet = await save((previous) => {
    if (previous.arrival && time < previous.arrival.time) {
      beforeArrival = true;
      return null;
    }
    return { ...previous, departure: time };
  }, departureFeedback);
  if (beforeArrival) {
    reportFieldError(departureTime, departureError, "Le départ doit être à la même heure que l’arrivée ou après.");
  }
  if (!sheet) return;
  renderDeparture(sheet.departure);
  renderReview(sheet);
  departureEditor.open = false;
  departureEditor.querySelector("summary").focus();
  inform("Départ enregistré.", departureFeedback);
});

eventForm.addEventListener("input", () => {
  eventDraft = true;
  clearFieldError(eventForm, eventError);
  updateExitGuard();
});
eventType.addEventListener("change", updateEventFields);
eventForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entry = formValues(eventForm);
  if (entry.type === "nap" && entry.wake <= entry.time) {
    reportFieldError(eventForm.elements.namedItem("wake"), eventError, "L’heure de réveil doit être après l’heure d’endormissement.");
    return;
  }
  if (entry.type !== "nap" && !entry.note) {
    reportFieldError(eventForm.elements.namedItem("note"), eventError, "Saisissez une information à transmettre.");
    return;
  }
  const editedId = editingId;
  entry.id = editedId ?? crypto.randomUUID();
  let changed = true;
  const updatedSheet = await save((sheet) => {
    const previous = sheet.events.find((record) => record.id === editedId);
    changed = !sameFields(previous, entry);
    if (!changed) return sheet;
    return {
      ...sheet,
      events: editedId
        ? sheet.events.map((record) => record.id === editedId ? entry : record)
        : [...sheet.events, entry],
      reviewed: false
    };
  }, eventFeedback);
  if (!updatedSheet) return;
  resetEventEditor();
  renderEvents(updatedSheet.events);
  if (!arrivalDraft) renderArrival(updatedSheet.arrival);
  renderReview(updatedSheet);
  eventEditor.querySelector("summary").focus();
  const message = editedId ? "Transmission modifiée." : "Transmission enregistrée.";
  inform(changed ? message : "Transmission inchangée.", eventFeedback);
});

cancelEdit.addEventListener("click", () => {
  if (saving) return;
  resetEventEditor();
  eventEditor.querySelector("summary").focus();
});
reviewed.addEventListener("change", async () => {
  const sheet = currentSheet();
  if (hasDraft()) {
    reviewed.checked = Boolean(sheet.reviewed);
    inform("Enregistrez les modifications en cours avant de confirmer la relecture.", reviewFeedback);
    return;
  }
  const wantsReview = reviewed.checked;
  let changedInAnotherTab = false;
  const updatedSheet = await save((latest) => {
    if (wantsReview && (JSON.stringify(latest.arrival) !== JSON.stringify(sheet.arrival)
      || JSON.stringify(latest.events) !== JSON.stringify(sheet.events))) {
      changedInAnotherTab = true;
      return null;
    }
    return { ...latest, reviewed: wantsReview };
  }, reviewFeedback);
  if (!updatedSheet) {
    if (changedInAnotherTab) {
      showSheet();
      inform("Cette fiche a changé dans un autre onglet. Relisez la version à jour.", reviewFeedback);
    }
    reviewed.checked = Boolean(currentSheet().reviewed);
    return;
  }
  renderReview(updatedSheet);
  inform(updatedSheet.reviewed ? "Fiche marquée comme relue." : "Fiche à relire.", reviewFeedback);
});
childSearch.addEventListener("input", renderOverview);
function showSection(id) {
  const section = roster.sections.find((item) => item.id === id) ?? roster.sections[0];
  sectionId = section.id;
  sectionSelect.value = sectionId;
  sectionTitle.textContent = section.name;
  document.querySelector("#open-activities").href = `activites.html?section=${encodeURIComponent(sectionId)}`;
  children = roster.children.filter((child) => child.sectionId === sectionId && !child.archived);
  selectedChild = children[0];
  childSearch.value = "";
  childSearch.disabled = children.length === 0;
  showSheet();
}

sectionSelect.addEventListener("change", () => {
  if (canDiscardDraft()) showSection(sectionSelect.value);
  else sectionSelect.value = sectionId;
});

day.addEventListener("change", () => {
  if (!day.validity.valid || !canDiscardDraft()) {
    day.value = selectedDate;
    return;
  }
  selectedDate = day.value;
  showSheet();
});
selectedDate = localDate();
day.value = selectedDate;
try {
  roster = readRoster();
  fillSectionOptions(sectionSelect, roster.sections);
  showSection(new URLSearchParams(location.search).get("section"));
} catch {
  sectionSelect.disabled = true;
  childSearch.disabled = true;
  searchEmpty.textContent = "Impossible de charger les effectifs. Vérifiez le stockage du navigateur puis rechargez la page.";
}
