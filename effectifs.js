"use strict";

const rosterKey = "ptitpilot-demo-effectifs-v1";

function readRoster() {
  const saved = localStorage.getItem(rosterKey);
  if (saved === null) {
    return {
      sections: [{ id: "demo", name: "Section de démonstration" }],
      children: [
        { id: "alma", name: "Alma", birthDate: "2026-02-06", sectionId: "demo" },
        { id: "noe", name: "Noé", birthDate: "2024-12-06", sectionId: "demo" },
        { id: "lina", name: "Lina", birthDate: "2023-12-06", sectionId: "demo" }
      ]
    };
  }
  const roster = JSON.parse(saved);
  if (!Array.isArray(roster?.sections) || !Array.isArray(roster.children)) {
    throw new Error("Format des effectifs inattendu");
  }
  return roster;
}

async function updateRoster(update) {
  function write() {
    const roster = readRoster();
    update(roster);
    localStorage.setItem(rosterKey, JSON.stringify(roster));
    return roster;
  }

  return navigator.locks ? navigator.locks.request(rosterKey, write) : write();
}

function fillSectionOptions(select, sections) {
  const options = sections.map(({ id, name }) => new Option(name, id));
  select.replaceChildren(...options);
}

function localDate(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0")
  ].join("-");
}

function childAge(birthDate, referenceDate) {
  if (!birthDate || referenceDate < birthDate) return "";
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number);
  const [year, month, day] = referenceDate.split("-").map(Number);
  const monthEnd = new Date(0);
  monthEnd.setUTCFullYear(year, month, 0);
  const anniversaryDay = Math.min(birthDay, monthEnd.getUTCDate());
  const months = (year - birthYear) * 12 + month - birthMonth - Number(day < anniversaryDay);
  if (months < 24) return `${months} mois`;
  const years = Math.floor(months / 12);
  const remaining = months % 12;
  return remaining ? `${years} ans et ${remaining} mois` : `${years} ans`;
}
