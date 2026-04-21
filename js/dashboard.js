// ── DASHBOARD.JS ─────────────────────────────────────────
// Builds the resource status cards and quick stats.
// buildDashboard() runs once on load with base values.
// updateDashboard() is called by allocator.js whenever sliders change.

let dashResources = [
  { label: "Hospital beds",   total: 200, available: 48 },
  { label: "ICU beds",        total: 40,  available: 7  },
  { label: "Doctors",         total: 30,  available: 11 },
  { label: "Nurses",          total: 80,  available: 22 },
  { label: "Ventilators",     total: 20,  available: 5  },
  { label: "Operating rooms", total: 8,   available: 3  },
];

// Decides color + label based on % available
function getCardStatus(pct) {
  if (pct <= 20) return { label: "Critical", cls: "badge-danger", color: "#dc2626" };
  if (pct <= 40) return { label: "Low",      cls: "badge-warn",   color: "#d97706" };
  return               { label: "Stable",   cls: "badge-ok",     color: "#16a34a" };
}

// Renders all cards from current dashResources values
function renderDashboard() {
  const grid = document.getElementById("dashCards");
  grid.innerHTML = "";

  let totalOccupied = 0;
  let totalCapacity = 0;

  dashResources.forEach(function(r) {
    const pct      = Math.round((r.available / r.total) * 100);
    const occupied = r.total - r.available;
    const st       = getCardStatus(pct);

    totalOccupied += occupied;
    totalCapacity += r.total;

    const card = document.createElement("div");
    card.className = "resource-card";
    card.innerHTML = `
      <p class="card-label">${r.label}</p>
      <p class="card-big" style="color:${st.color}">${r.available}</p>
      <p class="card-sub">${occupied} occupied &middot; ${r.total} total</p>
      <div class="bar-bg">
        <div class="bar-fill" style="width:${pct}%; background:${st.color}"></div>
      </div>
      <span class="badge ${st.cls}">${st.label} &middot; ${pct}% free</span>
    `;
    grid.appendChild(card);
  });

  const occupancyRate = Math.round((totalOccupied / totalCapacity) * 100);
  document.getElementById("occupancyRate").textContent = occupancyRate + "%";
}

// Called once on page load
function buildDashboard() {
  renderDashboard();
}

// Called by allocator.js whenever any slider changes
// beds, icu, docs, nurses, or come directly from sliders
function updateDashboard(beds, icu, docs, nurses, or_rooms) {
  dashResources[0].available = beds;
  dashResources[1].available = icu;
  dashResources[2].available = docs;
  dashResources[3].available = nurses;
  dashResources[4].available = Math.max(1, Math.ceil(beds * 0.1));
  dashResources[5].available = or_rooms;
  renderDashboard();
}