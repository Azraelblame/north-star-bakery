// Product favorites and client-side form validation.
const products = [
  { id: "loaf", name: "Signature Loaf" },
  { id: "croissant", name: "Croissant" },
  { id: "cookies", name: "Cookies" },
  { id: "cake", name: "Celebration Cake" }
];
const storageKey = "north-star-bakery-favorites";
let favorites = [];
let storageAvailable = true;

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved)
      ? products.filter(product => saved.includes(product.id)).map(product => product.id)
      : [];
  } catch {
    storageAvailable = false;
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(favorites));
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
}

function renderFavorites(message) {
  const list = document.getElementById("favorites-list");
  if (!list) return;
  list.replaceChildren();
  products.filter(product => favorites.includes(product.id)).forEach(product => {
    const item = document.createElement("li");
    item.textContent = product.name;
    list.append(item);
  });
  document.querySelectorAll("[data-favorite]").forEach(button => {
    const product = products.find(item => item.id === button.dataset.favorite);
    const selected = favorites.includes(product.id);
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = selected ? "Remove " + product.name : "Save " + product.name;
  });
  document.getElementById("favorites-count").textContent =
    favorites.length + (favorites.length === 1 ? " saved item" : " saved items");
  document.getElementById("favorites-empty").hidden = favorites.length > 0;
  document.getElementById("favorites-preorder").hidden = favorites.length === 0;
  document.getElementById("favorites-status").textContent =
    message + (storageAvailable ? "" : " Browser storage is unavailable; selections may not persist.");
}

function toggleFavorite(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  const wasSaved = favorites.includes(id);
  favorites = wasSaved ? favorites.filter(item => item !== id) : [...favorites, id];
  saveFavorites();
  renderFavorites(product.name + (wasSaved ? " removed." : " saved."));
}

function setupFavorites() {
  if (!document.getElementById("favorites-panel")) return;
  document.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", () => toggleFavorite(button.dataset.favorite));
  });
  document.getElementById("favorites-panel").hidden = false;
  document.querySelectorAll(".favorite-actions").forEach(group => { group.hidden = false; });
  renderFavorites(favorites.length ? "Your saved favorites have been restored." : "Choose a product to start your list.");
}

// Each rule pairs a field with a function returning its error message.
const validationRules = [
  { id: "name", check: field => field.value.trim().length < 2 ? "Please enter your name (at least 2 characters)." : "" },
  { id: "email", check: field => !field.value.trim() || field.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()) ? "Please enter a valid email address, such as name@example.com." : "" },
  { id: "request", check: field => !["preorder", "question"].includes(field.value) ? "Please select a request type." : "" },
  { id: "pickup", check: field => document.getElementById("request").value === "preorder" && !field.value ? "Please choose a pickup date for your preorder." : "" },
  { id: "details", check: field => field.value.trim().length < 10 ? "Please enter at least 10 characters describing your request." : "" }
];

function validateField(rule) {
  const field = document.getElementById(rule.id);
  const error = document.getElementById(rule.id + "-error");
  const message = rule.check(field);
  error.textContent = message;
  error.hidden = !message;
  field.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

function setupForm() {
  const form = document.getElementById("preorder-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  // Keep native validation available when JavaScript is disabled.
  form.noValidate = true;
  if (new URLSearchParams(location.search).get("favorites") === "1" && favorites.length) {
    document.getElementById("request").value = "preorder";
    document.getElementById("details").value = "I would like to preorder: " +
      products.filter(product => favorites.includes(product.id)).map(product => product.name).join(", ") + ".";
  }
  let attempted = false;
  validationRules.forEach(rule => {
    const field = document.getElementById(rule.id);
    const update = () => {
      status.textContent = "";
      if (attempted) {
        validateField(rule);
        if (rule.id === "request") validateField(validationRules.find(item => item.id === "pickup"));
      }
    };
    field.addEventListener("input", update);
    field.addEventListener("change", update);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    attempted = true;
    const invalid = validationRules.filter(rule => !validateField(rule));
    if (invalid.length) {
      status.textContent = "Please correct the highlighted fields before continuing.";
      document.getElementById(invalid[0].id).focus();
      return;
    }
    status.textContent = "Your request passed validation. This classroom demo does not send orders.";
  });
}

favorites = loadFavorites();
setupFavorites();
setupForm();
