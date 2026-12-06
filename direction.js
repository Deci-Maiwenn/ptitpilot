"use strict";

const sectionSelect = document.querySelector("#managed-section");
const sectionForm = document.querySelector("#section-form");
const childForm = document.querySelector("#child-form");
const birthDateField = childForm.elements.namedItem("birthDate");
const activeList = document.querySelector("#managed-children");
const archiveList = document.querySelector("#archived-children");
const archivePanel = document.querySelector("#archive-panel");
const statusMessage = document.querySelector("#direction-status");
const errorMessage = document.querySelector("#direction-error");
let roster;
let sectionId;
let saving = false;

birthDateField.max = localDate();

function birthDateEditor(child) {
  const editor = document.createElement("details");
  editor.className = "birth-date-editor";
  const summary = document.createElement("summary");
  summary.id = `birth-date-action-${child.id}`;
  summary.textContent = child.birthDate ? "Corriger la date de naissance" : "Renseigner la date de naissance";
  summary.setAttribute("aria-label", `${summary.textContent} pour ${child.name}`);

  const form = document.createElement("form");
  const label = document.createElement("label");
  label.append("Date de naissance");
  const field = document.createElement("input");
  field.type = "date";
  field.max = localDate();
  field.required = true;
  field.value = child.birthDate ?? "";
  label.append(field);
  const save = document.createElement("button");
  save.type = "submit";
  save.className = "btn";
  save.textContent = "Enregistrer la date";
  form.append(label, save);
  editor.append(summary, form);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const birthDate = field.value;
    const updated = await changeRoster((latest) => {
      const current = latest.children.find(({ id }) => id === child.id);
      current.birthDate = birthDate;
      delete current.age;
    }, `Date de naissance enregistrée pour ${child.name}.`);
    if (updated) document.getElementById(summary.id).focus();
  });
  return editor;
}

function renderChild(child) {
  const row = document.createElement("li");
  const name = document.createElement("strong");
  const age = childAge(child.birthDate, localDate());
  name.textContent = age ? `${child.name} · ${age}` : child.name;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "text-button";
  button.textContent = child.archived ? "Réinscrire" : "Retirer";
  button.setAttribute("aria-label", `${button.textContent} ${child.name}`);
  button.addEventListener("click", async () => {
    if (saving) return;
    if (!child.archived && !window.confirm(`Retirer ${child.name} de la section ? Les transmissions sont conservées et la réinscription reste possible.`)) return;
    const updated = await changeRoster((latest) => {
      const current = latest.children.find(({ id }) => id === child.id);
      if (current) current.archived = !child.archived;
    }, child.archived ? `${child.name} est de nouveau dans la section.` : `${child.name} a été retiré de la section.`);
    if (updated) {
      const focusTarget = child.archived || archivePanel.hidden
        ? document.querySelector("#child-name")
        : archivePanel.querySelector("summary");
      focusTarget.focus();
    }
  });
  row.append(name, button, birthDateEditor(child));
  return row;
}

function render() {
  const selected = roster.sections.find(({ id }) => id === sectionId) ?? roster.sections[0];
  sectionId = selected.id;
  fillSectionOptions(sectionSelect, roster.sections);
  sectionSelect.value = sectionId;
  document.querySelector("#roster-heading").textContent = selected.name;
  document.querySelector("#open-transmissions").href = `transmissions.html?section=${encodeURIComponent(sectionId)}`;
  const children = roster.children.filter((child) => child.sectionId === sectionId);
  const active = children.filter((child) => !child.archived);
  const archived = children.filter((child) => child.archived);
  document.querySelector("#roster-count").textContent = `${active.length} enfant${active.length > 1 ? "s" : ""}`;
  document.querySelector("#roster-empty").hidden = active.length > 0;
  activeList.replaceChildren(...active.map(renderChild));
  archiveList.replaceChildren(...archived.map(renderChild));
  archivePanel.hidden = archived.length === 0;
  document.querySelector("#archive-summary").textContent = `Enfants retirés (${archived.length})`;
}

async function changeRoster(update, message) {
  if (saving) return false;
  saving = true;
  errorMessage.textContent = "";
  statusMessage.textContent = "";
  try {
    roster = await updateRoster(update);
    render();
    statusMessage.textContent = message;
    return true;
  } catch (error) {
    errorMessage.textContent = error instanceof DuplicateSection
      ? "Une section porte déjà ce nom."
      : "Impossible d’enregistrer. Vérifiez le stockage du navigateur puis réessayez.";
    errorMessage.scrollIntoView({ block: "nearest" });
    return false;
  } finally {
    saving = false;
  }
}

class DuplicateSection extends Error {}

sectionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const field = sectionForm.elements.namedItem("name");
  const name = field.value.trim();
  if (!name) {
    field.value = "";
    field.reportValidity();
    return;
  }
  const id = crypto.randomUUID();
  const saved = await changeRoster((latest) => {
    if (latest.sections.some((section) => section.name.localeCompare(name, "fr", { sensitivity: "base" }) === 0)) {
      throw new DuplicateSection();
    }
    latest.sections.push({ id, name });
  }, `La section « ${name} » a été créée.`);
  if (saved) {
    sectionId = id;
    sectionForm.reset();
    childForm.reset();
    archivePanel.open = false;
    render();
    document.querySelector("#child-name").focus();
  }
});

childForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const field = childForm.elements.namedItem("name");
  const name = field.value.trim();
  if (!name) {
    field.value = "";
    field.reportValidity();
    return;
  }
  const child = {
    id: crypto.randomUUID(), name, birthDate: birthDateField.value, sectionId
  };
  if (await changeRoster((latest) => latest.children.push(child), `${name} a été ajouté à la section.`)) {
    childForm.reset();
    field.focus();
  }
});

sectionSelect.addEventListener("change", () => {
  if (saving) {
    sectionSelect.value = sectionId;
    return;
  }
  sectionId = sectionSelect.value;
  statusMessage.textContent = "";
  archivePanel.open = false;
  render();
});

try {
  roster = readRoster();
  render();
  document.querySelector("#direction-layout").hidden = false;
} catch {
  errorMessage.textContent = "Impossible de charger les effectifs. Vérifiez le stockage du navigateur puis rechargez la page.";
}
