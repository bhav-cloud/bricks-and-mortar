document.addEventListener("DOMContentLoaded", () => {
  const MATERIAL_META = {
    bricks: { label: "Bricks", icon: "🧱", step: "0.5" },
    cement: { label: "Cement", icon: "🏗️", step: "1" },
    steel: { label: "Steel Rod (TMT)", icon: "⚙️", step: "10" },
  };

  const wrap = document.getElementById("materialLines");
  wrap.innerHTML = Object.entries(MATERIAL_META).map(([mat, meta]) => `
    <div class="border border-charcoal/10 rounded-xl p-4" data-line="${mat}">
      <div class="flex items-center gap-3 mb-3">
        <input type="checkbox" id="enable_${mat}" class="w-4 h-4 accent-brick" />
        <label for="enable_${mat}" class="font-medium text-sm flex-1 cursor-pointer">${meta.icon} ${meta.label}</label>
        <span class="text-xs text-charcoal/40">₹<span class="rate-display">0</span> / ${ORDER_RATES[mat].unit}</span>
      </div>
      <div class="grid sm:grid-cols-3 gap-3 line-fields opacity-40 pointer-events-none">
        <div>
          <label class="text-xs text-charcoal/50 block mb-1">Brand Tier</label>
          <select class="tierSelect w-full border border-charcoal/15 rounded-lg px-3 py-2 text-sm">
            ${Object.entries(TIERS).map(([k, t]) => `<option value="${k}">${t.label}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="text-xs text-charcoal/50 block mb-1">Quantity (${ORDER_RATES[mat].unit})</label>
          <input type="number" min="0" step="${meta.step}" value="0" class="qtyInput w-full border border-charcoal/15 rounded-lg px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="text-xs text-charcoal/50 block mb-1">Subtotal</label>
          <p class="subtotalDisplay font-semibold text-sm py-2">₹0</p>
        </div>
      </div>
    </div>
  `).join("");

  const lines = Object.keys(MATERIAL_META).map((mat) => {
    const root = wrap.querySelector(`[data-line="${mat}"]`);
    return {
      mat,
      root,
      checkbox: root.querySelector(`#enable_${mat}`),
      fields: root.querySelector(".line-fields"),
      tierSelect: root.querySelector(".tierSelect"),
      qtyInput: root.querySelector(".qtyInput"),
      subtotalDisplay: root.querySelector(".subtotalDisplay"),
      rateDisplay: root.querySelector(".rate-display"),
    };
  });

  function recalc() {
    let subtotal = 0;
    const summaryLines = [];

    lines.forEach((line) => {
      const rate = ORDER_RATES[line.mat][line.tierSelect.value];
      line.rateDisplay.textContent = rate.toLocaleString("en-IN");

      const enabled = line.checkbox.checked;
      line.fields.classList.toggle("opacity-40", !enabled);
      line.fields.classList.toggle("pointer-events-none", !enabled);

      if (!enabled) {
        line.subtotalDisplay.textContent = "₹0";
        return;
      }
      const qty = parseFloat(line.qtyInput.value) || 0;
      const lineTotal = qty * rate;
      line.subtotalDisplay.textContent = formatINR(lineTotal);
      if (qty > 0) {
        subtotal += lineTotal;
        summaryLines.push({
          label: `${MATERIAL_META[line.mat].label} · ${qty} × ${ORDER_RATES[line.mat].unit} (${TIERS[line.tierSelect.value].label})`,
          amount: lineTotal,
        });
      }
    });

    const delivery = subtotal > 0 ? DELIVERY_FEE : 0;
    const gst = subtotal * GST_RATE;
    const total = subtotal + delivery + gst;

    document.getElementById("summaryLines").innerHTML = summaryLines.length
      ? summaryLines.map((l) => `<div class="flex justify-between gap-3"><span class="text-concrete/70">${l.label}</span><span class="font-medium whitespace-nowrap">${formatINR(l.amount)}</span></div>`).join("")
      : `<p class="text-concrete/40 text-sm">No materials selected yet.</p>`;

    document.getElementById("sumSubtotal").textContent = formatINR(subtotal);
    document.getElementById("sumDelivery").textContent = formatINR(delivery);
    document.getElementById("sumGst").textContent = formatINR(gst);
    document.getElementById("sumTotal").textContent = formatINR(total);

    return { subtotal, delivery, gst, total, summaryLines };
  }

  lines.forEach((line) => {
    line.checkbox.addEventListener("change", recalc);
    line.tierSelect.addEventListener("change", recalc);
    line.qtyInput.addEventListener("input", recalc);
  });
  recalc();

  document.getElementById("orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    const totals = recalc();

    if (totals.summaryLines.length === 0) {
      document.getElementById("orderError").classList.remove("hidden");
      return;
    }
    document.getElementById("orderError").classList.add("hidden");

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const orderPayload = {
      items: totals.summaryLines,
      subtotal: Math.round(totals.subtotal),
      delivery: totals.delivery,
      gst: Math.round(totals.gst),
      total: Math.round(totals.total),
      address: {
        line1: document.getElementById("addr1").value,
        line2: document.getElementById("addr2").value,
        city: document.getElementById("city").value,
        state: document.getElementById("state").value,
        pincode: document.getElementById("pincode").value,
      },
      customer: {
        name: document.getElementById("custName").value,
        phone: document.getElementById("custPhone").value,
        email: document.getElementById("custEmail").value,
      },
    };

    const orderId = saveRecord(STORAGE_KEYS.orders, orderPayload);

    document.getElementById("orderFormWrap").classList.add("hidden");
    const conf = document.getElementById("orderConfirmation");
    conf.classList.remove("hidden");
    document.getElementById("confOrderId").textContent = "#" + orderId;
    document.getElementById("confPhone").textContent = orderPayload.customer.phone;
    document.getElementById("confTotal").textContent = formatINR(orderPayload.total);
    document.getElementById("confSummary").innerHTML = totals.summaryLines
      .map((l) => `<div class="flex justify-between gap-3"><span class="text-charcoal/60">${l.label}</span><span class="font-medium whitespace-nowrap">${formatINR(l.amount)}</span></div>`)
      .join("");
    conf.scrollIntoView({ behavior: "smooth" });
  });
});
