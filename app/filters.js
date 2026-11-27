// DealHound filtering and sorting — pure functions over the deal list,
// so the same rules drive the page, the counts and the shareable URLs.

export function discountOf(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.was - deal.sale) * 100) / 100;
}

export function matchesQuery(deal, query) {
  if (!query) return true;
  const hay = `${deal.name} ${deal.store} ${deal.category} ${deal.blurb}`.toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((word) => hay.includes(word));
}

export function filterDeals(deals, state) {
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (state.minDiscount > 0 && discountOf(deal) < state.minDiscount) return false;
    if (state.newLowsOnly && deal.verdict !== "new-low") return false;
    if (!matchesQuery(deal, state.query)) return false;
    return true;
  });
}

export const SORTS = {
  discount: { label: "Biggest discount", run: (a, b) => discountOf(b) - discountOf(a) },
  saving: { label: "Biggest saving ($)", run: (a, b) => savedOf(b) - savedOf(a) },
  lowprice: { label: "Lowest price", run: (a, b) => a.sale - b.sale },
  highprice: { label: "Highest price", run: (a, b) => b.sale - a.sale },
  name: { label: "Name A–Z", run: (a, b) => a.name.localeCompare(b.name) },
};

export function sortDeals(deals, sortKey) {
  const sort = SORTS[sortKey] || SORTS.discount;
  return [...deals].sort(sort.run);
}

export function summarize(deals) {
  const totalSaved = deals.reduce((sum, deal) => sum + savedOf(deal), 0);
  const newLows = deals.filter((deal) => deal.verdict === "new-low").length;
  const stores = new Set(deals.map((deal) => deal.store)).size;
  return {
    count: deals.length,
    totalSaved: Math.round(totalSaved),
    newLows,
    stores,
  };
}
