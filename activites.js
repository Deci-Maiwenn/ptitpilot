"use strict";

const materials = {
  books: "Livres cartonnés",
  balls: "Grosses balles souples",
  cushions: "Coussins fermes",
  paper: "Grandes feuilles",
  crayons: "Gros crayons adaptés",
  blocks: "Grosses briques de construction",
  baskets: "Paniers peu profonds"
};
const groups = { petit: "Petit groupe", libre: "Jeu libre" };
const moods = { calme: "Retour au calme", bouger: "Bouger", explorer: "Explorer et créer" };
const ages = { 0: "moins de 12 mois", 12: "12 à 23 mois", 24: "2 ans", 36: "3 ans" };
const customMaterialPrefix = "custom:";

const activities = [
  {
    title: "Les échos du visage",
    image: "echos",
    minAge: 0, maxAge: 23, minutes: 5, group: "petit", mood: "calme", materials: [],
    steps: [
      "Installe-toi face aux enfants à leur hauteur.",
      "Fais un petit son ou une expression, puis laisse un temps de réponse.",
      "Reprends un son, un regard ou un mouvement proposé par un enfant."
    ]
  },
  {
    title: "Les gestes de la comptine",
    image: "comptine",
    minAge: 0, maxAge: 47, minutes: 5, group: "petit", mood: "calme", materials: [],
    steps: [
      "Choisis une comptine familière et trois gestes simples à montrer.",
      "Fredonne doucement en laissant les enfants regarder ou imiter.",
      "Refais le geste qui les intéresse et termine par un petit signe de la main."
    ]
  },
  {
    title: "De main en main, la balle roule",
    image: "balle",
    minAge: 12, maxAge: 47, minutes: 10, group: "petit", mood: "bouger", materials: ["balls"],
    ageTips: { 12: "Fais rouler la balle sur une courte distance. Attraper, toucher ou repousser la balle suffit pour participer." },
    steps: [
      "Assieds-toi par terre avec deux ou trois enfants face à toi.",
      "Fais rouler une grosse balle au sol vers un enfant et attends son retour.",
      "Élargis un peu le cercle ou propose de choisir à qui envoyer la balle."
    ]
  },
  {
    title: "Une page chacun",
    image: "lecture",
    minAge: 0, maxAge: 47, minutes: 10, group: "petit", mood: "calme", materials: ["books"],
    steps: [
      "Pose deux livres cartonnés à portée des enfants et laisse-les choisir.",
      "Décris ce que l’enfant regarde ou pointe, puis attends sa réaction.",
      "Laisse les enfants tourner les pages, revenir en arrière ou quitter le coin lecture."
    ]
  },
  {
    title: "Le chemin des coussins",
    image: "coussins",
    minAge: 24, maxAge: 47, minutes: 15, group: "petit", mood: "bouger", materials: ["cushions"],
    ageTips: {
      24: "Commence avec deux coussins. Laisse l’enfant reprendre le même trajet autant de fois qu’il le souhaite.",
      36: "Propose aux enfants d’inventer un chemin et de le montrer à un autre enfant."
    },
    steps: [
      "Dispose deux ou trois coussins bas et stables au sol, espacés les uns des autres.",
      "Laisse chaque enfant choisir de contourner un coussin ou de poser un pied dessus.",
      "Propose de refaire le trajet dans l’autre sens, avec l’adulte à côté."
    ]
  },
  {
    title: "Notre grande feuille",
    image: "dessin",
    minAge: 24, maxAge: 47, minutes: 15, group: "petit", mood: "explorer", materials: ["paper", "crayons"],
    ageTips: {
      24: "Laisse chacun choisir entre deux couleurs et faire un premier trait libre. Décris son geste sans lui demander de dessiner une forme.",
      36: "Invite les enfants à relier deux de leurs traces ou à raconter ce qu’ils voient sur la feuille."
    },
    steps: [
      "Pose une grande feuille à plat et distribue quelques gros crayons.",
      "Propose à chacun de laisser une trace à sa façon, à plusieurs sur la même feuille.",
      "Observe avec le groupe les lignes longues, les petits points et les couleurs choisies."
    ]
  },
  {
    title: "Tours à construire et à refaire",
    image: "tours",
    minAge: 12, maxAge: 47, minutes: 15, group: "libre", mood: "explorer", materials: ["blocks"],
    steps: [
      "Installe quelques grosses briques sur un espace dégagé au sol.",
      "Laisse les enfants empiler ou aligner les briques, seuls ou ensemble.",
      "Mets des mots sur leurs essais et laisse-les recommencer à leur rythme."
    ]
  },
  {
    title: "D’un panier à l’autre",
    image: "paniers",
    minAge: 12, maxAge: 47, minutes: 10, group: "libre", mood: "explorer", materials: ["blocks", "baskets"],
    steps: [
      "Place deux paniers et quelques grosses briques au sol.",
      "Laisse les enfants remplir, vider et déplacer les briques entre les paniers.",
      "Ajoute un panier si plusieurs enfants souhaitent manipuler en même temps."
    ]
  }
];

const library = document.querySelector("#activity-library");
const filters = document.querySelector("#activity-filters");
const filterFields = filters.elements;
const sectionSelect = document.querySelector("#activity-section");
const locationSelect = document.querySelector("#material-location");
const choices = document.querySelector("#material-choices");
const materialForm = document.querySelector("#add-material");
const materialName = document.querySelector("#material-name");
const availableMaterials = document.querySelector("#available-materials");
const availableEmpty = document.querySelector("#available-materials-empty");
const choicesEmpty = document.querySelector("#material-choices-empty");
const reserveOption = document.querySelector("#reserve-option");
const materialCount = document.querySelector("#material-count");
const inventoryStatus = document.querySelector("#inventory-status");
const inventoryUnavailable = document.querySelector("#inventory-unavailable");
const list = document.querySelector("#activity-list");
const heading = document.querySelector("#ideas-heading");
const count = document.querySelector("#activity-count");
const empty = document.querySelector("#activity-empty");
const activityEditor = document.querySelector("#activity-editor");
const activityForm = document.querySelector("#add-activity");
const activityRequirements = document.querySelector("#activity-requirements");
const activityError = document.querySelector("#activity-editor-error");
const activityStatus = document.querySelector("#activity-editor-status");
let roster;
let materialSaves = 0;
let activitySaving = false;

function materialCheckbox(value, name) {
  const label = document.createElement("label");
  label.className = "activity-check";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.name = "material";
  input.value = value;
  label.append(input, name);
  return label;
}

for (const [value, name] of Object.entries(materials)) {
  choices.append(materialCheckbox(value, name));
}

for (const [name, values] of Object.entries({ minAge: ages, maxAge: ages, group: groups, mood: moods })) {
  const field = activityForm.elements.namedItem(name);
  for (const [value, label] of Object.entries(values)) field.add(new Option(label, value));
}

function renderActivity(activity, selectedAge) {
  const item = document.createElement("li");
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  if (activity.id) details.id = `activity-${activity.id}`;
  if (activity.image) {
    const image = document.createElement("img");
    image.className = "activity-image";
    image.src = `images/activites/${activity.image}.jpg`;
    image.alt = "";
    image.loading = "lazy";
    image.width = 360;
    image.height = 240;
    summary.append(image);
  } else {
    summary.classList.add("activity-without-image");
  }
  const title = document.createElement("span");
  title.className = "activity-title";
  title.textContent = activity.title;
  const duration = document.createElement("span");
  duration.className = "activity-duration";
  duration.textContent = `${activity.minutes} min`;
  const meta = document.createElement("span");
  meta.className = "activity-meta";
  const singleBand = activity.maxAge === activity.minAge + 11;
  const ageRange = singleBand ? ages[activity.minAge] : activity.maxAge < 24
    ? `De ${activity.minAge} à ${activity.maxAge} mois`
    : `De ${activity.minAge ? activity.minAge / 12 : "la naissance"} à ${Math.floor(activity.maxAge / 12)} ans`;
  meta.textContent = `${ageRange} · ${groups[activity.group]} · ${moods[activity.mood]}`;
  const toggle = document.createElement("span");
  toggle.className = "activity-toggle";
  toggle.textContent = "Voir le déroulé";
  toggle.setAttribute("aria-hidden", "true");
  details.addEventListener("toggle", () => {
    toggle.textContent = details.open ? "Replier le déroulé" : "Voir le déroulé";
  });
  const supplies = document.createElement("span");
  supplies.className = "activity-meta";
  supplies.textContent = activity.materials.length
    ? activity.materials.map(materialLabel).join(", ")
    : "Sans matériel";
  summary.append(title, duration, meta, supplies, toggle);

  const instructions = document.createElement("div");
  instructions.className = "activity-instructions";
  const steps = document.createElement("ol");
  for (const step of activity.steps) {
    const line = document.createElement("li");
    line.textContent = step;
    steps.append(line);
  }
  instructions.append(steps);
  const ageTip = activity.ageTips?.[selectedAge];
  if (ageTip) {
    const tip = document.createElement("p");
    tip.className = "activity-age-tip";
    const tipHeading = document.createElement("strong");
    tipHeading.textContent = `Pour les ${ages[selectedAge]}`;
    tip.append(tipHeading, ` · ${ageTip}`);
    instructions.append(tip);
  }
  details.append(summary, instructions);
  item.append(details);
  return item;
}

function storedMaterials(sectionId, location) {
  return location === "reserve"
    ? roster?.reserveMaterials ?? []
    : roster?.sections.find(({ id }) => id === sectionId)?.materials ?? [];
}

function materialLabel(value) {
  return value.startsWith(customMaterialPrefix) ? value.slice(customMaterialPrefix.length) : materials[value] ?? value;
}

function materialKey(value) {
  return materialLabel(value).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function showActivityRequirements() {
  const selected = [...activityRequirements.querySelectorAll("input:checked")].map((input) => input.value);
  const selectedKeys = new Set(selected.map(materialKey));
  const values = [
    ...Object.keys(materials),
    ...storedMaterials(sectionSelect.value, "section"),
    ...storedMaterials(sectionSelect.value, "reserve"),
    ...selected
  ];
  const unique = new Map(values.map((value) => [materialKey(value), value]));
  const labels = [...unique].map(([key, value]) => {
    const label = materialCheckbox(value, materialLabel(value));
    label.querySelector("input").checked = selectedKeys.has(key);
    return label;
  });
  activityRequirements.replaceChildren(...labels);
}

function showInventory() {
  const saved = new Set(storedMaterials(sectionSelect.value, locationSelect.value));
  let suggestions = 0;
  for (const input of choices.querySelectorAll("input")) {
    const added = saved.has(input.value);
    if (added && document.activeElement === input) {
      const next = [...choices.querySelectorAll("input")].find((item) => !saved.has(item.value));
      (next ?? materialName).focus();
    }
    input.checked = added;
    input.closest("label").hidden = added;
    if (!added) suggestions += 1;
  }
  choicesEmpty.hidden = suggestions > 0;
  availableEmpty.hidden = saved.size > 0;
  const rows = [...saved].sort((a, b) => materialLabel(a).localeCompare(materialLabel(b), "fr")).map((value) => {
    const name = materialLabel(value);
    const row = document.createElement("li");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button";
    remove.textContent = "Retirer";
    remove.setAttribute("aria-label", `Retirer ${name}`);
    remove.addEventListener("click", () => {
      materialName.focus();
      saveMaterial(value, false);
    });
    row.append(name, remove);
    return row;
  });
  availableMaterials.replaceChildren(...rows);
  showActivityRequirements();
}

function chooseSection(id) {
  sectionSelect.value = roster.sections.some((section) => section.id === id) ? id : roster.sections[0].id;
  document.querySelector("#activity-transmissions").href =
    `transmissions.html?section=${encodeURIComponent(sectionSelect.value)}`;
  showInventory();
  showMatches();
}

async function saveMaterial(value, checked) {
  const sectionId = sectionSelect.value;
  const location = locationSelect.value;
  materialSaves += 1;
  inventoryStatus.textContent = "";
  try {
    roster = await updateRoster((latest) => {
      const owner = location === "reserve" ? latest : latest.sections.find(({ id }) => id === sectionId);
      if (!owner) throw new Error("Section introuvable");
      const field = location === "reserve" ? "reserveMaterials" : "materials";
      const saved = new Set(owner[field] ?? []);
      if (checked) {
        const key = materialKey(value);
        const alreadySaved = [...saved].some((item) => materialKey(item) === key);
        if (!alreadySaved) saved.add(value);
      } else {
        saved.delete(value);
      }
      owner[field] = [...saved];
    });
    inventoryStatus.textContent = "Matériel enregistré dans ce navigateur.";
    return true;
  } catch {
    inventoryStatus.textContent = "Impossible d’enregistrer le matériel. Réessaie.";
    return false;
  } finally {
    materialSaves -= 1;
    if (!materialSaves) {
      showInventory();
      showMatches();
    }
  }
}

function showMatches() {
  const age = filterFields.age.value;
  const time = filterFields.time.value;
  const mood = filterFields.mood.value;
  const group = filterFields.group.value;
  const limitMaterials = filterFields.limitMaterials.checked;
  reserveOption.hidden = !limitMaterials;
  const available = new Set(storedMaterials(sectionSelect.value, "section").map(materialKey));
  if (filterFields.includeReserve.checked) {
    for (const item of storedMaterials(sectionSelect.value, "reserve")) available.add(materialKey(item));
  }
  materialCount.textContent = available.size
    ? `${available.size} type${available.size > 1 ? "s" : ""} de matériel disponible${available.size > 1 ? "s" : ""}`
    : "Aucun matériel sélectionné. Les activités sans matériel restent proposées.";
  const matching = [...activities, ...(roster?.libraryActivities ?? [])].filter((activity) =>
    (!age || (activity.minAge <= Number(age) && activity.maxAge >= Number(age) + 11))
    && (!time || activity.minutes <= Number(time))
    && (!mood || activity.mood === mood)
    && (!group || activity.group === group)
    && (!limitMaterials || activity.materials.every((value) => available.has(materialKey(value))))
  ).sort((a, b) => {
    if (age) {
      const tipOrder = Number(Boolean(b.ageTips?.[age])) - Number(Boolean(a.ageTips?.[age]));
      if (tipOrder) return tipOrder;
      const rangeOrder = b.minAge - a.minAge || a.maxAge - b.maxAge;
      if (rangeOrder) return rangeOrder;
    }
    return a.minutes - b.minutes;
  });

  heading.textContent = age ? `Idées d’activités · ${ages[age]}` : "Idées d’activités";
  count.textContent = matching.length
    ? `${matching.length} activité${matching.length > 1 ? "s" : ""}`
    : "Aucune activité trouvée";
  empty.hidden = matching.length > 0;
  list.replaceChildren(...matching.map((activity) => renderActivity(activity, age)));
}

filters.addEventListener("submit", (event) => event.preventDefault());
filters.addEventListener("change", showMatches);
filters.addEventListener("reset", () => queueMicrotask(showMatches));
sectionSelect.addEventListener("change", () => chooseSection(sectionSelect.value));
locationSelect.addEventListener("change", () => {
  inventoryStatus.textContent = "";
  showInventory();
});
choices.addEventListener("change", (event) => {
  saveMaterial(event.target.value, event.target.checked);
});
materialForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const entered = materialName.value;
  const name = entered.trim().replace(/\s+/gu, " ");
  if (!name) {
    materialName.value = "";
    materialName.reportValidity();
    return;
  }
  const customValue = `${customMaterialPrefix}${name}`;
  const suggested = Object.keys(materials).find((key) => materialKey(key) === materialKey(customValue));
  const saved = await saveMaterial(suggested ?? customValue, true);
  if (saved && materialName.value === entered) materialName.value = "";
});

activityForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (activitySaving) return;
  const data = new FormData(activityForm);
  const title = data.get("title").trim();
  const minAge = Number(data.get("minAge"));
  const lastBand = Number(data.get("maxAge") || data.get("minAge"));
  const steps = data.get("steps").split(/\r?\n/u).map((step) => step.trim()).filter(Boolean);
  activityError.textContent = "";
  activityStatus.textContent = "";
  if (!title || !steps.length) {
    activityError.textContent = !title ? "Renseigne le nom de l’activité." : "Écris au moins une étape.";
    activityForm.elements.namedItem(!title ? "title" : "steps").focus();
    return;
  }
  if (lastBand < minAge) {
    activityError.textContent = "La dernière tranche doit être égale ou supérieure à la première.";
    activityForm.elements.namedItem("maxAge").focus();
    return;
  }
  const activity = {
    id: crypto.randomUUID(),
    title,
    minAge,
    maxAge: lastBand + 11,
    minutes: Number(data.get("minutes")),
    group: data.get("group"),
    mood: data.get("mood"),
    materials: data.getAll("material"),
    steps
  };
  activitySaving = true;
  try {
    roster = await updateRoster((latest) => {
      latest.libraryActivities ??= [];
      latest.libraryActivities.push(activity);
    });
    activityForm.reset();
    activityEditor.open = false;
    showMatches();
    const savedCard = document.getElementById(`activity-${activity.id}`);
    activityStatus.textContent = savedCard
      ? "Fiche ajoutée à la bibliothèque dans ce navigateur."
      : "Fiche enregistrée. Efface les filtres pour la retrouver dans la bibliothèque.";
    if (savedCard) savedCard.open = true;
    (savedCard ?? activityEditor).querySelector("summary").focus();
  } catch {
    activityError.textContent = "Impossible d’enregistrer la fiche. Réessaie.";
  } finally {
    activitySaving = false;
  }
});

window.addEventListener("storage", (event) => {
  if (event.key !== rosterKey || !roster) return;
  const sectionId = sectionSelect.value;
  try {
    roster = readRoster();
    fillSectionOptions(sectionSelect, roster.sections);
    chooseSection(sectionId);
  } catch {
    inventoryUnavailable.textContent = "Impossible de relire le matériel enregistré.";
  }
});

try {
  roster = readRoster();
  fillSectionOptions(sectionSelect, roster.sections);
  chooseSection(new URLSearchParams(location.search).get("section"));
} catch {
  sectionSelect.disabled = true;
  document.querySelector("#material-filter").disabled = true;
  document.querySelector("#activity-inventory").hidden = true;
  activityEditor.hidden = true;
  inventoryUnavailable.textContent = "Le catalogue est accessible. Le matériel enregistré est indisponible.";
  showMatches();
}
library.hidden = false;
