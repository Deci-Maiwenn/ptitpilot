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
const arrivalForm = document.querySelector("#arrival-form");
const arrivalEditor = document.querySelector("#arrival-editor");
const arrivalTime = arrivalForm.elements.namedItem("time");
const departureForm = document.querySelector("#departure-form");
const departureEditor = document.querySelector("#departure-editor");
const departureTime = departureForm.elements.namedItem("time");
const eventForm = document.querySelector("#event-form");
const eventEditor = document.querySelector("#event-editor");
const eventType = document.querySelector("#event-type");
const eventList = document.querySelector("#event-list");
const eventSectionTitle = document.querySelector("#events-title");
const showAllEvents = document.querySelector("#show-all-events");
const resolveCategory = document.querySelector("#resolve-category");
const absenceAction = document.querySelector("#absence-action");
const attendanceFeedback = document.querySelector("#attendance-feedback");
const presentSections = daySheet.querySelectorAll("[data-present-only]");
const feedback = document.querySelector("#feedback");
const arrivalFeedback = document.querySelector("#arrival-feedback");
const eventFeedback = document.querySelector("#event-feedback");
const departureFeedback = document.querySelector("#departure-feedback");
const feedbackRegions = [feedback, attendanceFeedback, arrivalFeedback, eventFeedback, departureFeedback];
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
const eventTypes = Object.keys(category);

let sheets = {};
let editingId = null;
let eventCategory = null;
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
  return saved[key] ?? { arrival: null, events: [] };
}

function currentSheet(child) {
  return readSheet(sheets, sheetKey(child));
}

function inform(message, target = feedback) {
  for (const region of feedbackRegions) {
    region.textContent = region === target ? message : "";
  }
}

async function save(update, target, { allowAbsent = false, child = selectedChild } = {}) {
  if (saving || !day.reportValidity()) return null;
  const key = sheetKey(child);
  saving = true;

  // Keep the storage read and write together when two tabs are open.
  function write() {
    const saved = readStorage();
    sheets = saved;
    const previous = readSheet(saved, key);
    if (previous.absent && !allowAbsent) {
      inform("Cette fiche est marquée absente. Annulez l’absence pour pouvoir la modifier.", target);
      return null;
    }
    const updatedSheet = update(previous);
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

function prefillPresenceTime(editor) {
  const isArrival = editor === arrivalEditor;
  const field = isArrival ? arrivalTime : departureTime;
  if (selectedChild && !(isArrival ? arrivalDraft : departureDraft)) {
    const sheet = currentSheet();
    const storedTime = isArrival ? sheet.arrival?.time : sheet.departure;
    const now = new Date();
    field.value = storedTime ?? (selectedDate === localDate(now) ? now.toTimeString().slice(0, 5) : "");
  }
  return field;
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
  if (eventCategory) eventType.value = eventCategory;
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
  const visibleEvents = eventCategory ? events.filter((event) => event.type === eventCategory) : events;
  const empty = document.querySelector("#empty-events");
  empty.hidden = visibleEvents.length > 0;
  const resolved = eventCategory && (currentSheet().confirmedEmpty ?? []).includes(eventCategory);
  empty.textContent = resolved ? "Rubrique confirmée sans note."
    : eventCategory ? "Aucune note dans cette rubrique." : "Les transmissions ajoutées apparaîtront ici par heure.";
  eventSectionTitle.textContent = eventCategory ? category[eventCategory].title : "Dans la journée";
  showAllEvents.hidden = !eventCategory;
  resolveCategory.hidden = !eventCategory || visibleEvents.length > 0;
  resolveCategory.textContent = resolved ? "Annuler la confirmation" : "Confirmer qu’il n’y a rien à noter";
  eventList.replaceChildren();
  for (const event of [...visibleEvents].sort((a, b) => a.time.localeCompare(b.time))) {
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

function hasAttendance(sheet) {
  return Boolean(sheet.arrival || sheet.departure || sheet.events.length);
}

function presenceActionLabel(sheet) {
  return sheet.absent ? "Noter la présence" : "Noter l’absence";
}

function missingFields(sheet) {
  const covered = new Set([...(sheet.confirmedEmpty ?? []), ...sheet.events.map((event) => event.type)]);
  return Number(!sheet.arrival) + eventTypes.filter((type) => !covered.has(type)).length;
}

function completionLabel(sheet, missing) {
  if (sheet.absent) return "Absent pour cette journée";
  if (!missing) return "Fiche complète";
  return `${missing} rubrique${missing > 1 ? "s" : ""} à compléter`;
}

function canDiscardDraft() {
  return !saving && (!hasDraft() || window.confirm("Quitter cette saisie sans l’enregistrer ?"));
}

function selectSheet(child) {
  if (saving) return false;
  if (child !== selectedChild) {
    if (!canDiscardDraft()) return false;
    selectedChild = child;
    showSheet();
  }
  return true;
}

function openSheet(child, target) {
  if (!selectSheet(child)) return;
  if (target && currentSheet().absent) {
    sheetTitle.focus();
    return;
  }
  if ((!target && eventCategory) || (target === eventEditor && (editingId || eventCategory))) {
    if (eventDraft && !canDiscardDraft()) return;
    eventCategory = null;
    resetEventEditor();
    renderEvents(currentSheet().events);
  }
  if (target) {
    target.open = true;
    if (target === arrivalEditor || target === departureEditor) {
      prefillPresenceTime(target).focus();
      return;
    }
    target.querySelector("summary").focus();
    return;
  }
  sheetTitle.focus();
}

function openEventCategory(child, type) {
  if (!selectSheet(child)) return;
  if (currentSheet().absent) {
    sheetTitle.focus();
    return;
  }
  if (eventCategory === type && eventDraft) {
    eventEditor.open = true;
    eventType.focus();
    return;
  }
  if (eventDraft && !canDiscardDraft()) return;
  eventCategory = type;
  resetEventEditor();
  const events = currentSheet().events;
  renderEvents(events);
  if (events.some((event) => event.type === type) || currentSheet().confirmedEmpty?.includes(type)) {
    eventSectionTitle.focus();
  } else {
    eventEditor.open = true;
    eventType.focus();
  }
}

function renderOverview() {
  const presentRows = [];
  const absentRows = [];
  const search = childSearch.value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  let completeCount = 0;
  let absentCount = 0;
  for (const child of children) {
    const sheet = currentSheet(child);
    const missing = missingFields(sheet);
    if (sheet.absent) absentCount += 1;
    else if (!missing) completeCount += 1;
    const searchableName = child.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    if (!searchableName.includes(search)) continue;
    const row = document.createElement("li");
    row.className = "child-row";
    row.dataset.childId = child.id;
    row.classList.toggle("is-selected", child === selectedChild);
    row.classList.toggle("is-absent", Boolean(sheet.absent));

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
    status.classList.toggle("is-complete", !sheet.absent && !missing);
    status.classList.toggle("needs-completion", !sheet.absent && missing > 0);
    status.textContent = sheet.absent ? "Absent" : missing ? "À compléter" : "Fiche complète";
    header.append(initial, heading, status);
    const completion = document.createElement("p");
    completion.className = "child-completion";
    completion.textContent = `${missing} rubrique${missing > 1 ? "s" : ""} manquante${missing > 1 ? "s" : ""}`;

    const summary = document.createElement("div");
    summary.className = "child-summary";
    const fields = [
      ["Accueil", sheet.arrival && clockText(sheet.arrival.time), arrivalEditor],
      ...[["Activité", "activity"], ["Sieste", "nap"], ["Repas", "meal"], ["Goûter", "snack"], ["Infos", "extra"]]
        .map(([label, type]) => [label, sheet.events.filter((entry) => entry.type === type).length
          || (sheet.confirmedEmpty?.includes(type) ? "Sans note" : ""), type]),
      ["Départ", sheet.departure && clockText(sheet.departure), departureEditor]
    ];
    for (const [label, value, target] of fields) {
      const field = document.createElement("button");
      field.type = "button";
      const term = document.createElement("span");
      term.className = "child-summary-label";
      term.textContent = label;
      const description = document.createElement("span");
      description.className = "child-summary-value";
      description.textContent = value || "—";
      const labelValue = typeof value === "number" ? `${value} note${value > 1 ? "s" : ""}` : value;
      field.classList.toggle("has-value", Boolean(value));
      field.setAttribute("aria-label", `${label} pour ${child.name}, ${value ? labelValue : "aucune saisie"}`);
      field.addEventListener("click", () => {
        if (typeof target === "string") openEventCategory(child, target);
        else openSheet(child, target);
      });
      field.append(term, description);
      summary.append(field);
    }

    const actions = document.createElement("div");
    actions.className = "child-actions";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "text-button child-open-sheet";
    open.textContent = "Voir la fiche";
    open.setAttribute("aria-label", `Voir la fiche de ${child.name}`);
    if (child === selectedChild) open.setAttribute("aria-current", "true");
    open.addEventListener("click", () => openSheet(child, null));
    const presence = document.createElement("button");
    presence.type = "button";
    presence.className = "text-button child-presence-action";
    presence.textContent = presenceActionLabel(sheet);
    presence.setAttribute("aria-label", `${presence.textContent} pour ${child.name}`);
    presence.addEventListener("click", () => changePresence(child, presence));
    actions.append(open, presence);
    row.append(header);
    if (!sheet.absent) {
      if (missing) row.append(completion);
      row.append(summary);
    }
    row.append(actions);
    if (sheet.absent) absentRows.push(row);
    else presentRows.push(row);
  }
  const presentCount = children.length - absentCount;
  document.querySelector("#presence-count").textContent =
    `${presentCount} présent${presentCount > 1 ? "s" : ""} · ${absentCount} absent${absentCount > 1 ? "s" : ""}`;
  document.querySelector("#completion-count").textContent =
    `${completeCount} fiche${completeCount > 1 ? "s" : ""} complète${completeCount > 1 ? "s" : ""} sur ${presentCount}`;
  sectionList.replaceChildren(...presentRows, ...absentRows);
  if (presentRows.length || absentRows.length) searchEmpty.textContent = "";
  else searchEmpty.textContent = children.length
    ? "Aucun enfant ne correspond à ce prénom."
    : "Aucun enfant inscrit dans cette section.";
}

function renderCompletion(sheet) {
  document.querySelector("#sheet-completion").textContent = completionLabel(sheet, missingFields(sheet));
  document.querySelector("#sheet-absence").hidden = !sheet.absent;
  absenceAction.textContent = presenceActionLabel(sheet);
  for (const section of presentSections) section.hidden = Boolean(sheet.absent);
  renderOverview();
}

function showSheet() {
  eventCategory = null;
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
  renderCompletion(sheet);
  inform(storedDataError ? "Les anciennes saisies de démonstration sont illisibles dans ce navigateur." : "");
}

for (const editor of [arrivalEditor, departureEditor]) {
  editor.addEventListener("toggle", () => {
    if (editor.open) prefillPresenceTime(editor);
  });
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
    return changed ? { ...previous, arrival } : previous;
  }, arrivalFeedback);
  if (afterDeparture) {
    reportFieldError(arrivalTime, arrivalError, "L’arrivée doit être à la même heure que le départ ou avant.");
  }
  if (!sheet) return;
  renderArrival(arrival);
  if (!eventDraft) renderEvents(sheet.events);
  renderCompletion(sheet);
  arrivalEditor.open = false;
  arrivalEditor.querySelector("summary").focus();
  inform(changed ? "Accueil enregistré." : "Accueil inchangé.", arrivalFeedback);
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
  renderCompletion(sheet);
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
      confirmedEmpty: (sheet.confirmedEmpty ?? []).filter((type) => type !== entry.type)
    };
  }, eventFeedback);
  if (!updatedSheet) return;
  if (eventCategory && entry.type !== eventCategory) eventCategory = null;
  resetEventEditor();
  renderEvents(updatedSheet.events);
  if (!arrivalDraft) renderArrival(updatedSheet.arrival);
  renderCompletion(updatedSheet);
  eventEditor.querySelector("summary").focus();
  const message = editedId ? "Transmission modifiée." : "Transmission enregistrée.";
  inform(changed ? message : "Transmission inchangée.", eventFeedback);
});

cancelEdit.addEventListener("click", () => {
  if (saving) return;
  resetEventEditor();
  eventEditor.querySelector("summary").focus();
});
showAllEvents.addEventListener("click", () => {
  if (saving || (eventDraft && !canDiscardDraft())) return;
  eventCategory = null;
  resetEventEditor();
  renderEvents(currentSheet().events);
  eventSectionTitle.focus();
});
resolveCategory.addEventListener("click", async () => {
  if (!eventCategory || saving || (eventDraft && !canDiscardDraft())) return;
  const type = eventCategory;
  const confirmEmpty = !currentSheet().confirmedEmpty?.includes(type);
  let hasSavedNotes = false;
  const updatedSheet = await save((previous) => {
    if (previous.events.some((event) => event.type === type)) {
      hasSavedNotes = true;
      return null;
    }
    const confirmedEmpty = new Set(previous.confirmedEmpty ?? []);
    if (confirmEmpty) confirmedEmpty.add(type);
    else confirmedEmpty.delete(type);
    return { ...previous, confirmedEmpty: [...confirmedEmpty] };
  }, eventFeedback);
  if (!updatedSheet) {
    if (hasSavedNotes) {
      resetEventEditor();
      renderEvents(currentSheet().events);
      renderCompletion(currentSheet());
      eventSectionTitle.focus();
      inform("Une note est déjà enregistrée dans cette rubrique.", eventFeedback);
    }
    return;
  }
  resetEventEditor();
  renderEvents(updatedSheet.events);
  renderCompletion(updatedSheet);
  resolveCategory.focus();
  inform(confirmEmpty ? "Rubrique confirmée sans note." : "Confirmation retirée.", eventFeedback);
});

async function changePresence(child, trigger) {
  if (saving || (child === selectedChild && !canDiscardDraft())) return;
  const sheet = currentSheet(child);
  const markAbsent = !sheet.absent;
  const hadRecords = markAbsent && hasAttendance(sheet);
  if (hadRecords && !window.confirm(`Marquer ${child.name} absent pour cette journée ? Les transmissions déjà saisies seront conservées et réapparaîtront si vous notez sa présence.`)) return;
  const card = trigger.closest(".child-row");
  const target = card ? attendanceFeedback : feedback;
  const index = [...sectionList.children].indexOf(card);
  let newAttendance = false;
  const updatedSheet = await save((previous) => {
    if (markAbsent && !hadRecords && hasAttendance(previous)) {
      newAttendance = true;
      return null;
    }
    return { ...previous, absent: markAbsent };
  }, target, { allowAbsent: true, child });
  if (!updatedSheet) {
    if (newAttendance) inform("Des transmissions viennent d’être enregistrées pour cet enfant. Réessayez pour confirmer l’absence.", target);
    return;
  }
  const restoreFocus = document.activeElement === trigger;
  if (child === selectedChild) showSheet();
  else renderOverview();
  if (card && restoreFocus) {
    const rows = [...sectionList.children];
    const changed = rows.find((row) => row.dataset.childId === child.id);
    const present = rows.filter((row) => !row.classList.contains("is-absent"));
    const next = markAbsent ? present[Math.min(index, present.length - 1)] ?? changed : changed;
    next?.querySelector(".child-presence-action").focus();
  } else if (restoreFocus) {
    absenceAction.focus();
  }
  inform(markAbsent ? `Absence enregistrée pour ${child.name}.` : `Présence enregistrée pour ${child.name}.`, target);
}

absenceAction.addEventListener("click", () => changePresence(selectedChild, absenceAction));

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
