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
    const openSubmenu = event.target.closest(".site-submenu[open]");
    const openMenu = openSubmenu || siteMenu;
    const trigger = openSubmenu ? openSubmenu.querySelector("summary") : menuTrigger;
    openMenu.open = false;
    trigger.focus();
  }
});
