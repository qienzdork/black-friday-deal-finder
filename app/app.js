// DealHound app wiring — reads the controls, keeps the filter state in
// the URL so a filtered view can be shared, and re-renders on every change.

import { DEALS, CATEGORIES, STORES, CHECKED_NOTE } from "./deals.js";
import { filterDeals, sortDeals, summarize, SORTS } from "./filters.js";
import { renderDeals, renderCount, money } from "./render.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("category-pills");
const storeSelect = document.getElementById("store-filter");
const discountSelect = document.getElementById("discount-filter");
const sortSelect = document.getElementById("sort-select");
const newLowsToggle = document.getElementById("new-lows-only");
const clearButton = document.getElementById("clear-filters");
const emptyState = document.getElementById("empty-state");

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "discount",
  newLowsOnly: false,
};

function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const query = params.get("q") || "";
  const category = params.get("cat") || "All";
  const store = params.get("store") || "All";
  const minDiscount = parseInt(params.get("min") || "0", 10) || 0;
  const sort = params.get("sort") || "discount";
  const newLowsOnly = params.get("lows") === "1";
  if (CATEGORIES.includes(category)) state.category = category;
  if (STORES.includes(store)) state.store = store;
  if (Object.prototype.hasOwnProperty.call(SORTS, sort)) state.sort = sort;
  state.query = query;
  state.minDiscount = minDiscount;
  state.newLowsOnly = newLowsOnly;
}

function writeStateToUrl() {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.sort !== "discount") params.set("sort", state.sort);
  if (state.newLowsOnly) params.set("lows", "1");
  const query = params.toString();
  const url = query ? "?" + query : window.location.pathname;
  window.history.replaceState(null, "", url);
}

function applyFilters() {
  const filtered = sortDeals(filterDeals(DEALS, state), state.sort);
  renderDeals(grid, filtered);
  renderCount(countLine, filtered.length, DEALS.length);
  emptyState.hidden = filtered.length !== 0;
  writeStateToUrl();
}

function buildCategoryPills() {
  for (const category of CATEGORIES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pill";
    button.textContent = category;
    button.setAttribute("aria-pressed", String(category === state.category));
    button.addEventListener("click", () => {
      state.category = category;
      for (const pill of categoryRow.children) {
        pill.setAttribute("aria-pressed", String(pill.textContent === category));
      }
      applyFilters();
    });
    categoryRow.appendChild(button);
  }
}

function buildStoreOptions() {
  for (const store of STORES) {
    const option = document.createElement("option");
    option.value = store;
    option.textContent = store === "All" ? "All stores" : store;
    storeSelect.appendChild(option);
  }
}

function buildDiscountOptions() {
  const bands = [
    [0, "Any discount"],
    [20, "20% off or more"],
    [30, "30% off or more"],
    [40, "40% off or more"],
    [50, "50% off or more"],
  ];
  for (const [value, label] of bands) {
    const option = document.createElement("option");
    option.value = String(value);
    option.textContent = label;
    discountSelect.appendChild(option);
  }
}

function buildSortOptions() {
  for (const [key, sort] of Object.entries(SORTS)) {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = "Sort: " + sort.label;
    sortSelect.appendChild(option);
  }
}

function syncControls() {
  searchBox.value = state.query;
  storeSelect.value = state.store;
  discountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  newLowsToggle.checked = state.newLowsOnly;
  for (const pill of categoryRow.children) {
    pill.setAttribute("aria-pressed", String(pill.textContent === state.category));
  }
}

function showStats() {
  const stats = summarize(DEALS);
  document.getElementById("stat-deals").textContent = String(stats.count);
  document.getElementById("stat-saved").textContent = money(stats.totalSaved);
  document.getElementById("stat-lows").textContent = String(stats.newLows);
  document.getElementById("stat-stores").textContent = String(stats.stores);
}

searchBox.addEventListener("input", () => {
  state.query = searchBox.value;
  applyFilters();
});
storeSelect.addEventListener("change", () => {
  state.store = storeSelect.value;
  applyFilters();
});
discountSelect.addEventListener("change", () => {
  state.minDiscount = parseInt(discountSelect.value, 10) || 0;
  applyFilters();
});
sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  applyFilters();
});
newLowsToggle.addEventListener("change", () => {
  state.newLowsOnly = newLowsToggle.checked;
  applyFilters();
});
clearButton.addEventListener("click", () => {
  state.query = "";
  state.category = "All";
  state.store = "All";
  state.minDiscount = 0;
  state.sort = "discount";
  state.newLowsOnly = false;
  syncControls();
  applyFilters();
});

document.getElementById("checked-note").textContent = CHECKED_NOTE;

readStateFromUrl();
buildCategoryPills();
buildStoreOptions();
buildDiscountOptions();
buildSortOptions();
showStats();
syncControls();
applyFilters();
