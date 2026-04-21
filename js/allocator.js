// ── ALLOCATOR.JS ─────────────────────────────────────────
// Handles the Allocator tab.
// Reads 6 sliders → calculates required resources →
// shows gap analysis + recommendations.
// Also syncs values to dashboard cards in real time.

// Industry standard ratios:
// 1 doctor  per 10 patients
// 1 nurse   per 4  patients
// 10% of patients may need ICU
// 5%  of patients may need surgery (OR)

function getAllocStatus(have, need) {
  const ratio = have / need;
  if (ratio >= 1)    return { label: "Sufficient",   cls: "badge-ok",     color: "#16a34a" };
  if (ratio >= 0.75) return { label: "Slightly low", cls: "badge-warn",   color: "#d97706" };
  return                    { label: "Insufficient", cls: "badge-danger", color: "#dc2626" };
}

// ── PUSH TO JSONBIN ───────────────────────────────────────
// Called every time sliders change — updates live data online
function pushToJSONBin(beds, icu, docs, nurses, or_rooms, patients) {
  const data = {
    beds:        beds,
    icu:         icu,
    doctors:     docs,
    nurses:      nurses,
    or_rooms:    or_rooms,
    patients:    patients,
    ventilators: Math.max(1, Math.ceil(beds * 0.1)),
    occupancy:   Math.round(((200 - beds) / 200) * 100)
  };

  fetch("https://api.jsonbin.io/v3/b/69e60598aaba8821971ab7b4", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": "$2a$10$pQybn.0Xdcw0ExVmUDkSAOYzk/l/MX.mw5rvTsEkoJ96t.Hzs.CDG"
    },
    body: JSON.stringify(data)
  })
  .then(function(res) { return res.json(); })
  .then(function(json) { console.log("JSONBin updated:", json); })
  .catch(function(err) { console.error("JSONBin error:", err); });
}

function updateAllocator() {
  const beds     = parseInt(document.getElementById("bedsSlider").value);
  const docs     = parseInt(document.getElementById("docsSlider").value);
  const nurses   = parseInt(document.getElementById("nursesSlider").value);
  const patients = parseInt(document.getElementById("patientsSlider").value);
  const icu      = parseInt(document.getElementById("icuSlider").value);
  const or_rooms = parseInt(document.getElementById("orSlider").value);

  // Required resources based on patient count
  const neededBeds   = patients;
  const neededDocs   = Math.ceil(patients / 10);
  const neededNurses = Math.ceil(patients / 4);
  const neededICU    = Math.ceil(patients * 0.1);
  const neededOR     = Math.ceil(patients * 0.05);

  const resources = [
    { label: "Beds",            have: beds,     need: neededBeds,   unit: "beds"    },
    { label: "Doctors",         have: docs,     need: neededDocs,   unit: "doctors" },
    { label: "Nurses",          have: nurses,   need: neededNurses, unit: "nurses"  },
    { label: "ICU beds",        have: icu,      need: neededICU,    unit: "beds"    },
    { label: "Operating rooms", have: or_rooms, need: neededOR,     unit: "rooms"   },
  ];

  // Build allocation cards
  const grid = document.getElementById("allocGrid");
  grid.innerHTML = "";

  const recs = [];
  let critCount = 0;

  resources.forEach(function(r) {
    const gap = r.have - r.need;
    const st  = getAllocStatus(r.have, r.need);

    if (r.have < r.need) critCount++;

    const gapColor = gap >= 0 ? "#16a34a" : "#dc2626";
    const gapText  = gap >= 0 ? "+" + gap : String(gap);

    const card = document.createElement("div");
    card.className = "alloc-card";
    card.innerHTML = `
      <p class="alloc-label">${r.label}</p>
      <div class="alloc-row">
        <span class="alloc-key">Available</span>
        <span class="alloc-val">${r.have}</span>
      </div>
      <div class="alloc-row">
        <span class="alloc-key">Required</span>
        <span class="alloc-val">${r.need}</span>
      </div>
      <div class="gap-row">
        <span class="gap-txt">
          Gap: <strong style="color:${gapColor}">${gapText} ${r.unit}</strong>
        </span>
        <span class="badge ${st.cls}">${st.label}</span>
      </div>
    `;
    grid.appendChild(card);

    if (gap < 0) {
      recs.push({
        color: st.color,
        text: `Allocate ${Math.abs(gap)} more ${r.label.toLowerCase()} — currently ${Math.abs(gap)} short for expected patient load.`
      });
    } else if (gap > r.need * 0.4) {
      recs.push({
        color: "#16a34a",
        text: `${r.label} are well-stocked. Consider reallocating ${Math.floor(gap * 0.3)} to other departments.`
      });
    }
  });

  // Recommendations
  const recList = document.getElementById("recList");
  recList.innerHTML = "";

  if (recs.length === 0) {
    recList.innerHTML = `
      <div class="rec-item">
        <div class="rec-dot" style="background:#16a34a"></div>
        All resources are adequately allocated for the predicted patient load.
      </div>
    `;
  } else {
    recs.forEach(function(r) {
      const d = document.createElement("div");
      d.className = "rec-item";
      d.innerHTML = `
        <div class="rec-dot" style="background:${r.color}"></div>
        ${r.text}
      `;
      recList.appendChild(d);
    });
  }

  // Sync to alerts
  updateAlerts(beds, docs, nurses, patients, critCount, icu, or_rooms);

  // Sync to dashboard cards in real time
  updateDashboard(beds, icu, docs, nurses, or_rooms);
  pushToJSONBin(beds, icu, docs, nurses, or_rooms, patients);
}

function initAllocator() {
  const sliders = ["beds", "docs", "nurses", "patients", "icu", "or"];

  sliders.forEach(function(id) {
    const slider     = document.getElementById(id + "Slider");
    const valDisplay = document.getElementById(id + "Val");

    slider.addEventListener("input", function() {
      valDisplay.textContent = slider.value;
      updateAllocator();
    });
  });

  // Run once on load
  updateAllocator();
}