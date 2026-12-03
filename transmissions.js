"use strict";

const storageKey = "ptitpilot-demo-transmissions-v1";
const child = document.querySelector("#child");
const day = document.querySelector("#day");
const arrivalForm = document.querySelector("#arrival-form");
const arrivalEditor = document.querySelector("#arrival-editor");
const eventForm = document.querySelector("#event-form");
const eventEditor = document.querySelector("#event-editor");
const eventType = document.querySelector("#event-type");
const eventList = document.querySelector("#event-list");
const feedback = document.querySelector("#feedback");
const eventError = document.querySelector("#event-error");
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

try {
  sheets = JSON.parse(localStorage.getItem(storageKey)) ?? {};
  if (typeof sheets !== "object" || Array.isArray(sheets)) {
    throw new Error("Format de stockage inattendu");
  }
} catch {
  sheets = {};
  storedDataError = true;
}

function localDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function sheetKey() {
  return `${child.value}/${day.value}`;
}

function currentSheet() {
  return sheets[sheetKey()] ?? { arrival: null, events: [] };
}

function inform(message) {
  feedback.hidden = !message;
  feedback.textContent = message;
}

function save(sheet) {
  if (!day.reportValidity()) return false;
  if (storedDataError) {
    inform("Le navigateur n’a pas pu lire les saisies existantes. Ouvrez la démo dans un autre profil de navigateur pour enregistrer de nouveaux exemples.");
    return false;
  }
  const updated = { ...sheets, [sheetKey()]: sheet };
  try {
    localStorage.setItem(storageKey, JSON.stringify(updated));
    sheets = updated;
    return true;
  } catch {
    inform("L’enregistrement a échoué. Vérifiez que le navigateur autorise le stockage local, puis réessayez.");
    return false;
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
  eventEditor.open = false;
  document.querySelector("#event-action").textContent = "Ajouter une transmission";
  cancelEdit.hidden = true;
  updateEventFields();
}

function openEvent(event) {
  editingId = event.id;
  eventForm.reset();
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

function showSheet() {
  if (!day.reportValidity()) return;
  const name = child.selectedOptions[0].textContent.split(" · ")[0];
  const date = new Date(`${day.value}T12:00:00`);
  document.querySelector("#sheet-title").textContent = `Journée de ${name}`;
  document.querySelector("#sheet-date").textContent = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long"
  }).format(date);
  const sheet = currentSheet();
  arrivalEditor.open = false;
  resetEventEditor();
  renderArrival(sheet.arrival);
  renderEvents(sheet.events);
  inform(storedDataError ? "Les anciennes saisies de démonstration sont illisibles dans ce navigateur." : "");
}

arrivalForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const arrival = formValues(arrivalForm);
  if (!save({ ...currentSheet(), arrival })) return;
  renderArrival(arrival);
  arrivalEditor.open = false;
  arrivalEditor.querySelector("summary").focus();
  inform("Accueil enregistré.");
});

eventForm.addEventListener("input", () => { eventError.hidden = true; });
eventType.addEventListener("change", updateEventFields);
eventForm.addEventListener("submit", (event) => {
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
  const sheet = currentSheet();
  const message = editingId ? "Transmission modifiée." : "Transmission enregistrée.";
  entry.id = editingId ?? crypto.randomUUID();
  const events = editingId
    ? sheet.events.map((record) => record.id === editingId ? entry : record)
    : [...sheet.events, entry];
  if (!save({ ...sheet, events })) return;
  resetEventEditor();
  renderEvents(events);
  eventEditor.querySelector("summary").focus();
  inform(message);
});

cancelEdit.addEventListener("click", () => {
  resetEventEditor();
  eventEditor.querySelector("summary").focus();
});
child.addEventListener("change", showSheet);
day.addEventListener("change", showSheet);
day.value = localDate(new Date());
showSheet();
