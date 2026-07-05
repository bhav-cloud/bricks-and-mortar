document.addEventListener("DOMContentLoaded", () => {
  function timeAgo(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  }

  function render() {
    const orders = getRecords(STORAGE_KEYS.orders);
    const estimates = getRecords(STORAGE_KEYS.estimates);

    document.getElementById("statEstimates").textContent = estimates.length;
    document.getElementById("statOrders").textContent = orders.length;
    document.getElementById("statOrderValue").textContent = formatINR(orders.reduce((sum, o) => sum + (o.total || 0), 0));

    const ordersBody = document.getElementById("ordersBody");
    document.getElementById("ordersEmpty").classList.toggle("hidden", orders.length > 0);
    ordersBody.innerHTML = orders.map((o) => `
      <tr class="border-t border-charcoal/5">
        <td class="px-4 py-3 font-medium text-brick">#${o.id}</td>
        <td class="px-4 py-3">${o.customer?.name || "—"}</td>
        <td class="px-4 py-3">${o.customer?.phone || "—"}</td>
        <td class="px-4 py-3 max-w-[220px] truncate">${[o.address?.line1, o.address?.city, o.address?.state, o.address?.pincode].filter(Boolean).join(", ")}</td>
        <td class="px-4 py-3 max-w-[260px]"><span class="text-xs text-charcoal/60">${(o.items || []).map((i) => i.label).join("; ")}</span></td>
        <td class="px-4 py-3 text-right font-semibold">${formatINR(o.total || 0)}</td>
        <td class="px-4 py-3 text-xs text-charcoal/50">${timeAgo(o.createdAt)}</td>
      </tr>
    `).join("");

    const estimatesBody = document.getElementById("estimatesBody");
    document.getElementById("estimatesEmpty").classList.toggle("hidden", estimates.length > 0);
    estimatesBody.innerHTML = estimates.map((e) => `
      <tr class="border-t border-charcoal/5">
        <td class="px-4 py-3">${e.plotArea}</td>
        <td class="px-4 py-3">${e.floors}</td>
        <td class="px-4 py-3 capitalize">${e.constructionType}</td>
        <td class="px-4 py-3 capitalize">${TIERS[e.brickTier]?.label || e.brickTier}</td>
        <td class="px-4 py-3 capitalize">${TIERS[e.cementTier]?.label || e.cementTier}</td>
        <td class="px-4 py-3 capitalize">${TIERS[e.steelTier]?.label || e.steelTier}</td>
        <td class="px-4 py-3 text-right font-semibold">${formatINR(e.total || 0)}</td>
        <td class="px-4 py-3 text-xs text-charcoal/50">${timeAgo(e.createdAt)}</td>
      </tr>
    `).join("");
  }

  document.getElementById("clearOrders").addEventListener("click", () => {
    if (confirm("Clear all saved orders on this device?")) { clearRecords(STORAGE_KEYS.orders); render(); }
  });
  document.getElementById("clearEstimates").addEventListener("click", () => {
    if (confirm("Clear all saved estimates on this device?")) { clearRecords(STORAGE_KEYS.estimates); render(); }
  });

  render();
});
