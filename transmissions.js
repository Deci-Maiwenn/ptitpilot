"use strict";

const storageKey = "ptitpilot-demo-transmissions-v1";
const day = document.querySelector("#day");
const sectionList = document.querySelector("#section-list");
const sheetTitle = document.querySelector("#sheet-title");
const reviewed = document.querySelector("#reviewed");
const arrivalForm = document.querySelector("#arrival-form");
const arrivalEditor = document.querySelector("#arrival-editor");
const eventForm = document.querySelector("#event-form");
const eventEditor = document.querySelector("#event-editor");
const eventType = document.querySelector("#event-type");
const eventList = document.querySelector("#event-list");
const feedback = document.querySelector("#feedback");
const eventError = document.querySelector("#event-error");
const cancelEdit = document.querySelector("#cancel-edit");
const children = [
  { id: "alma", name: "Alma", age: "10 mois" },
  { id: "noe", name: "Noé", age: "2 ans" },
  { id: "lina", name: "Lina", age: "3 ans" }
];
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
let selectedChild = children[0];
let selectedDate;
let arrivalDraft = false;
let eventDraft = false;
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

function localDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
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

function inform(message) {
  feedback.hidden = !message;
  feedback.textContent = message;
}

async function save(update) {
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
    inform("L’enregistrement a échoué. Vérifiez que le navigateur autorise le stockage local, puis réessayez.");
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

function renderArrival(arrival) {
  const summary = document.querySelector("#arrival-summary");
  document.querySelector("#arrival-action").textContent = arrival ? "Modifier l’accueil" : "Renseigner l’accueil";
  arrivalForm.reset();
  arrivalDraft = false;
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
  eventError.hidden = true;
}

function resetEventEditor() {
  editingId = null;
  eventForm.reset();
  eventDraft = false;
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
  return !saving && (!(arrivalDraft || eventDraft) || window.confirm("Quitter cette saisie sans l’enregistrer ?"));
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
    target.querySelector("summary").focus();
    return;
  }
  sheetTitle.focus();
}

function renderOverview() {
  const rows = [];
  let reviewCount = 0;
  for (const child of children) {
    const sheet = currentSheet(child);
    if (sheet.reviewed) reviewCount += 1;
    const row = document.createElement("li");
    row.className = "child-row";
    row.classList.toggle("is-selected", child === selectedChild);

    const header = document.createElement("div");
    header.className = "child-row-header";
    const heading = document.createElement("h3");
    heading.textContent = `${child.name} · ${child.age}`;
    const status = document.createElement("span");
    status.className = "child-status";
    status.classList.toggle("has-review", Boolean(sheet.reviewed));
    status.textContent = sheet.reviewed ? "Relue" : hasEntries(sheet) ? "À relire" : "Aucune saisie";
    header.append(heading, status);

    const summary = document.createElement("dl");
    summary.className = "child-summary";
    const fields = [
      ["Accueil", sheet.arrival ? clockText(sheet.arrival.time) : "—"],
      ["Activité", sheet.events.filter((entry) => entry.type === "activity").length],
      ["Sieste", sheet.events.filter((entry) => entry.type === "nap").length],
      ["Repas", sheet.events.filter((entry) => entry.type === "meal").length],
      ["Goûter", sheet.events.filter((entry) => entry.type === "snack").length],
      ["Infos", sheet.events.filter((entry) => entry.type === "extra").length]
    ];
    for (const [label, value] of fields) {
      const field = document.createElement("div");
      const term = document.createElement("dt");
      term.textContent = label;
      const description = document.createElement("dd");
      description.textContent = value || "—";
      if (!value || value === "—") description.setAttribute("aria-label", "Aucune saisie");
      field.append(term, description);
      summary.append(field);
    }

    const actions = document.createElement("div");
    actions.className = "child-actions";
    for (const [label, target] of [
      [sheet.arrival ? "Modifier l’accueil" : "Noter l’accueil", arrivalEditor],
      ["Ajouter une note", eventEditor],
      ["Voir la fiche", null]
    ]) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "text-button";
      button.textContent = label;
      button.setAttribute("aria-label", `${label} pour ${child.name}`);
      button.addEventListener("click", () => openSheet(child, target));
      actions.append(button);
    }
    row.append(header, summary, actions);
    rows.push(row);
  }
  document.querySelector("#review-count").textContent =
    `${reviewCount} fiche${reviewCount > 1 ? "s" : ""} relue${reviewCount > 1 ? "s" : ""} sur ${children.length}`;
  sectionList.replaceChildren(...rows);
}

function renderReview(sheet) {
  reviewed.checked = Boolean(sheet.reviewed);
  reviewed.disabled = !hasEntries(sheet);
  renderOverview();
}

function showSheet() {
  const date = new Date(`${selectedDate}T12:00:00`);
  sheetTitle.textContent = `Journée de ${selectedChild.name}`;
  document.querySelector("#sheet-date").textContent = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long"
  }).format(date);
  const sheet = currentSheet();
  arrivalEditor.open = false;
  resetEventEditor();
  renderArrival(sheet.arrival);
  renderEvents(sheet.events);
  renderReview(sheet);
  inform(storedDataError ? "Les anciennes saisies de démonstration sont illisibles dans ce navigateur." : "");
}

arrivalForm.addEventListener("input", () => { arrivalDraft = true; });
arrivalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const arrival = formValues(arrivalForm);
  const sheet = await save((previous) => ({ ...previous, arrival, reviewed: false }));
  if (!sheet) return;
  renderArrival(arrival);
  if (!eventDraft) renderEvents(sheet.events);
  renderReview(sheet);
  arrivalEditor.open = false;
  arrivalEditor.querySelector("summary").focus();
  inform("Accueil enregistré.");
});

eventForm.addEventListener("input", () => {
  eventDraft = true;
  eventError.hidden = true;
});
eventType.addEventListener("change", updateEventFields);
eventForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entry = formValues(eventForm);
  if (entry.type === "nap" && entry.wake < entry.time) {
    eventError.textContent = "L’heure de réveil doit être après l’heure d’endormissement.";
    eventError.hidden = false;
    eventForm.elements.namedItem("wake").focus();
    return;
  }
  if (entry.type !== "nap" && !entry.note) {
    eventError.textContent = "Saisissez une information à transmettre.";
    eventError.hidden = false;
    eventForm.elements.namedItem("note").focus();
    return;
  }
  const editedId = editingId;
  const message = editedId ? "Transmission modifiée." : "Transmission enregistrée.";
  entry.id = editedId ?? crypto.randomUUID();
  const updatedSheet = await save((sheet) => ({
    ...sheet,
    events: editedId
      ? sheet.events.map((record) => record.id === editedId ? entry : record)
      : [...sheet.events, entry],
    reviewed: false
  }));
  if (!updatedSheet) return;
  resetEventEditor();
  renderEvents(updatedSheet.events);
  if (!arrivalDraft) renderArrival(updatedSheet.arrival);
  renderReview(updatedSheet);
  eventEditor.querySelector("summary").focus();
  inform(message);
});

cancelEdit.addEventListener("click", () => {
  if (saving) return;
  resetEventEditor();
  eventEditor.querySelector("summary").focus();
});
reviewed.addEventListener("change", async () => {
  const sheet = currentSheet();
  if (arrivalDraft || eventDraft) {
    reviewed.checked = Boolean(sheet.reviewed);
    inform("Enregistrez les modifications en cours avant de confirmer la relecture.");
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
  });
  if (!updatedSheet) {
    if (changedInAnotherTab) {
      showSheet();
      inform("Cette fiche a changé dans un autre onglet. Relisez la version à jour.");
    }
    reviewed.checked = Boolean(currentSheet().reviewed);
    return;
  }
  renderReview(updatedSheet);
  inform(updatedSheet.reviewed ? "Fiche marquée comme relue." : "Fiche à relire.");
});
day.addEventListener("change", () => {
  if (!day.validity.valid || !canDiscardDraft()) {
    day.value = selectedDate;
    return;
  }
  selectedDate = day.value;
  showSheet();
});
selectedDate = localDate(new Date());
day.value = selectedDate;
showSheet();
