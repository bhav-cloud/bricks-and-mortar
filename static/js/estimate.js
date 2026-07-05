document.addEventListener("DOMContentLoaded", () => {
  const materials = ["bricks", "cement", "steel"];
  const state = { constructionType: "standard", bricks: "none", cement: "none", steel: "none", fileName: null };

  // ---- Render construction quality cards ----
  const ctWrap = document.getElementById("constructionTypes");
  ctWrap.innerHTML = Object.entries(CONSTRUCTION_TYPES).map(([key, t]) => `
    <div>
      <input type="radio" name="constructionType" id="ct_${key}" value="${key}" class="hidden" ${key === "standard" ? "checked" : ""} />
      <label for="ct_${key}" class="block border-2 border-charcoal/10 rounded-xl p-3.5 cursor-pointer transition-colors">
        <span class="font-semibold text-sm block">${t.label}</span>
        <span class="text-xs text-charcoal/50 block mt-0.5">${t.blurb}</span>
        <span class="text-xs font-medium text-brick block mt-1.5">₹${t.ratePerSqft.toLocaleString("en-IN")}/sqft</span>
      </label>
    </div>
  `).join("");

  // ---- Render brand tier cards per material ----
  materials.forEach((mat) => {
    const wrap = document.querySelector(`[data-material="${mat}"]`);
    wrap.innerHTML = Object.entries(TIERS).map(([key, tier]) => {
      const premium = MATERIAL_PREMIUM_PER_SQFT[mat][key];
      return `
      <div>
        <input type="radio" name="${mat}Tier" id="${mat}_${key}" value="${key}" class="hidden" ${key === "none" ? "checked" : ""} />
        <label for="${mat}_${key}" class="block border-2 border-charcoal/10 rounded-xl p-3 cursor-pointer transition-colors text-center">
          <span class="text-sm font-medium block">${tier.label}</span>
          <span class="text-xs text-charcoal/45 block mt-1">${premium === 0 ? "Included" : "+₹" + premium + "/sqft"}</span>
        </label>
      </div>`;
    }).join("");
  });

  // ---- File upload ----
  const fileInput = document.getElementById("mapUpload");
  const dropZoneLabel = fileInput.closest("label");
  const preview = document.getElementById("filePreview");
  const previewImg = document.getElementById("filePreviewImg");
  const previewIcon = document.getElementById("filePreviewIcon");
  const previewName = document.getElementById("filePreviewName");
  const previewSize = document.getElementById("filePreviewSize");

  function handleFile(file) {
    if (!file) return;
    state.fileName = file.name;
    previewName.textContent = file.name;
    previewSize.textContent = (file.size / 1024).toFixed(0) + " KB";
    preview.classList.remove("hidden");
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        previewImg.src = e.target.result;
        previewImg.classList.remove("hidden");
        previewIcon.classList.add("hidden");
      };
      reader.readAsDataURL(file);
    } else {
      previewImg.classList.add("hidden");
      previewIcon.classList.remove("hidden");
    }
  }

  fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));
  ["dragover", "dragleave", "drop"].forEach((evt) => {
    dropZoneLabel.addEventListener(evt, (e) => {
      e.preventDefault();
      dropZoneLabel.classList.toggle("dragover", evt === "dragover");
    });
  });
  dropZoneLabel.addEventListener("drop", (e) => {
    if (e.dataTransfer.files[0]) {
      fileInput.files = e.dataTransfer.files;
      handleFile(e.dataTransfer.files[0]);
    }
  });
  document.getElementById("removeFile").addEventListener("click", () => {
    fileInput.value = "";
    state.fileName = null;
    preview.classList.add("hidden");
  });

  // ---- Calculate ----
  const form = document.getElementById("estimateForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const plotArea = parseFloat(document.getElementById("plotArea").value);
    const floors = parseInt(document.getElementById("floors").value, 10);
    const constructionType = form.querySelector('input[name="constructionType"]:checked').value;
    const brickTier = form.querySelector('input[name="bricksTier"]:checked').value;
    const cementTier = form.querySelector('input[name="cementTier"]:checked').value;
    const steelTier = form.querySelector('input[name="steelTier"]:checked').value;

    if (!plotArea || plotArea < 100) {
      document.getElementById("plotArea").focus();
      return;
    }

    const totalArea = plotArea * floors;
    const baseCost = totalArea * CONSTRUCTION_TYPES[constructionType].ratePerSqft;
    const bricksCost = totalArea * MATERIAL_PREMIUM_PER_SQFT.bricks[brickTier];
    const cementCost = totalArea * MATERIAL_PREMIUM_PER_SQFT.cement[cementTier];
    const steelCost = totalArea * MATERIAL_PREMIUM_PER_SQFT.steel[steelTier];
    const total = baseCost + bricksCost + cementCost + steelCost;

    document.getElementById("totalCost").textContent = formatINR(total);
    document.getElementById("perSqftCost").textContent = formatINR(total / totalArea) + " / sqft · " + totalArea.toLocaleString("en-IN") + " sqft total";
    document.getElementById("bdBase").textContent = formatINR(baseCost);
    document.getElementById("bdBricks").textContent = formatINR(bricksCost);
    document.getElementById("bdCement").textContent = formatINR(cementCost);
    document.getElementById("bdSteel").textContent = formatINR(steelCost);
    document.getElementById("bdTotal").textContent = formatINR(total);
    document.getElementById("breakdown").classList.remove("hidden");
    document.getElementById("resultHint").textContent = "Estimate saved. Figures are indicative and may vary based on site inspection and local market rates.";
    document.getElementById("proceedToOrder").classList.remove("hidden");

    saveRecord(STORAGE_KEYS.estimates, {
      plotArea, floors, constructionType, brickTier, cementTier, steelTier,
      totalArea, total: Math.round(total), fileName: state.fileName,
    });

    document.getElementById("resultPanel").scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
});
