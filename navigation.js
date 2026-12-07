"use strict";

const siteMenu = document.querySelector(".site-menu");
const menuTrigger = siteMenu.querySelector("summary");

document.addEventListener("click", (event) => {
  if (!siteMenu.contains(event.target) || event.target.closest(".site-menu-panel a")) {
    siteMenu.open = false;
  }
});

siteMenu.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteMenu.open) {
    event.preventDefault();
    siteMenu.open = false;
    menuTrigger.focus();
  }
});
