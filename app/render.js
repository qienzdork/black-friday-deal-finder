// DealHound card rendering — builds one deal card per deal and the
// result-count line, using only DOM APIs (no innerHTML for deal data).

import { discountOf, savedOf } from "./filters.js";
import { CHECKED_AT, VERDICT_LABELS } from "./deals.js";

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function verdictChip(deal) {
  const chip = el("span", "verdict verdict-" + deal.verdict, VERDICT_LABELS[deal.verdict]);
  chip.title = deal.evidence;
  return chip;
}

export function dealCard(deal) {
  const card = el("article", "deal-card");
  card.dataset.id = deal.id;

  const top = el("div", "deal-top");
  top.appendChild(el("span", "deal-category", deal.category));
  top.appendChild(el("span", "deal-store", deal.store));
  card.appendChild(top);

  card.appendChild(el("h3", "deal-name", deal.name));
  card.appendChild(el("p", "deal-blurb", deal.blurb));

  const prices = el("div", "deal-prices");
  prices.appendChild(el("span", "deal-sale", money(deal.sale)));
  prices.appendChild(el("span", "deal-was", money(deal.was)));
  const off = el("span", "deal-off", "-" + discountOf(deal) + "%");
  prices.appendChild(off);
  card.appendChild(prices);

  const save = el("p", "deal-save", "You save " + money(savedOf(deal)));
  card.appendChild(save);

  const verdictRow = el("div", "deal-verdict-row");
  verdictRow.appendChild(verdictChip(deal));
  verdictRow.appendChild(el("span", "deal-evidence", deal.evidence));
  card.appendChild(verdictRow);

  const meta = el("div", "deal-meta");
  meta.appendChild(el("span", "deal-checked", "Checked " + CHECKED_AT));
  meta.appendChild(el("span", "deal-source", "Source: " + deal.source));
  card.appendChild(meta);

  const link = el("a", "deal-link", "View at " + deal.store + " →");
  link.href = deal.url;
  link.target = "_blank";
  link.rel = "noopener";
  card.appendChild(link);

  return card;
}

export function renderDeals(grid, deals) {
  grid.replaceChildren();
  for (const deal of deals) grid.appendChild(dealCard(deal));
}

export function renderCount(node, shown, total) {
  node.textContent =
    shown === total
      ? `Showing all ${total} deals`
      : `Showing ${shown} of ${total} deals`;
}
