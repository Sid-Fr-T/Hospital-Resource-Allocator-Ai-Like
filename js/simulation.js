// ── SIMULATION.JS ────────────────────────────────────────
// Simulates real-time patient inflow prediction.
// Every 30 seconds:
//   - Patient count fluctuates up or down randomly
//   - Available resources adjust accordingly
//   - Allocator + Alerts update automatically
//   - A "last updated" ticker counts up in real time

// ── SIMULATION STATE ──────────────────────────────────────
// These are the "current" live values the simulation works with
const simState = {
  patients:  80,
  beds:      48,
  docs:      11,
  nurses:    22,
  icu:       7,
  or:        3,

  minPatients: 20,
  maxPatients: 180,

  secondsSinceUpdate: 0,
  updateInterval: 30,
};

// ── HELPER: random integer between min and max (inclusive) ─
function randBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ── HELPER: clamp a value between min and max ─────────────
function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

// ── TREND LABEL ───────────────────────────────────────────
// Returns an arrow + label based on change in patient count
function getTrendLabel(change) {
  if (change > 10) return { text: "↑ Surge incoming",    color: "#dc2626" };
  if (change > 0)  return { text: "↑ Slight increase",   color: "#d97706" };
  if (change < -10)return { text: "↓ Load reducing",     color: "#16a34a" };
  if (change < 0)  return { text: "↓ Slight decrease",   color: "#16a34a" };
  return                   { text: "→ Steady",            color: "#2563eb" };
}

// ── MAIN SIMULATION TICK ──────────────────────────────────
// Called every second by setInterval in startSimulation()
function simulationTick() {
  simState.secondsSinceUpdate++;
  updateTickerDisplay();

  // Every 30 seconds — generate new prediction
  if (simState.secondsSinceUpdate >= simState.updateInterval) {
    simState.secondsSinceUpdate = 0;
    generateNewPrediction();
  }
}

// ── GENERATE NEW PREDICTION ───────────────────────────────
// Randomly shifts patient count and adjusts resources
function generateNewPrediction() {
  const prevPatients = simState.patients;

  // Randomly increase or decrease patients by 5–25
  const change = randBetween(-25, 25);
  simState.patients = clamp(simState.patients + change, simState.minPatients, simState.maxPatients);

  // Resources fluctuate slightly to simulate staff shifts / discharges
  simState.beds   = clamp(simState.beds   + randBetween(-5, 5),  10, 200);
  simState.docs   = clamp(simState.docs   + randBetween(-2, 2),  2,  30);
  simState.nurses = clamp(simState.nurses + randBetween(-3, 3),  5,  80);
  simState.icu    = clamp(simState.icu    + randBetween(-2, 2),  1,  40);
  simState.or     = clamp(simState.or     + randBetween(-1, 1),  1,  20);

  const actualChange = simState.patients - prevPatients;
  const trend = getTrendLabel(actualChange);

  // Update the allocator sliders to reflect new values
  updateSliders();

  // Update the dashboard cards with new values
  updateDashboard(simState.beds, simState.docs, simState.nurses, simState.patients);

  // Update the live status bar
  updateLiveStatusBar(trend, actualChange);

  // Flash the status bar to draw attention
  flashStatusBar();

  // 🔗 SEND DATA TO BACKEND
fetch("http://192.168.1.50/update", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    beds: simState.beds,
    icu: simState.icu,
    doctors: simState.docs,
    nurses: simState.nurses,
    patients: simState.patients
  })
});

}

// ── UPDATE SLIDERS ────────────────────────────────────────
// Pushes new sim values into the allocator sliders
// then triggers allocator to recalculate everything
function updateSliders() {
  const fields = [
    { id: "bedsSlider",     val: simState.beds     },
    { id: "docsSlider",     val: simState.docs     },
    { id: "nursesSlider",   val: simState.nurses   },
    { id: "patientsSlider", val: simState.patients },
    { id: "icuSlider",      val: simState.icu      },
    { id: "orSlider",       val: simState.or       },
  ];

  fields.forEach(function(f) {
    const slider   = document.getElementById(f.id);
    const display  = document.getElementById(f.id.replace("Slider", "Val"));
    slider.value   = f.val;
    display.textContent = f.val;
  });

  // Trigger allocator recalculation (which also updates alerts)
  updateAllocator();
}

// ── TICKER DISPLAY ────────────────────────────────────────
// Updates the "Next update in Xs" countdown in the status bar
function updateTickerDisplay() {
  const remaining = simState.updateInterval - simState.secondsSinceUpdate;
  const ticker = document.getElementById("simTicker");
  if (ticker) {
    ticker.textContent = "Next update in " + remaining + "s";
  }
}

// ── LIVE STATUS BAR ───────────────────────────────────────
// Updates the trend label and patient count in the status bar
function updateLiveStatusBar(trend, change) {
  const trendEl = document.getElementById("simTrend");
  const countEl = document.getElementById("simPatientCount");
  const changeEl = document.getElementById("simChange");

  if (trendEl) {
    trendEl.textContent = trend.text;
    trendEl.style.color = trend.color;
  }
  if (countEl) {
    countEl.textContent = simState.patients + " patients predicted";
  }
  if (changeEl) {
    const sign = change >= 0 ? "+" : "";
    changeEl.textContent = sign + change + " from last update";
    changeEl.style.color = change >= 0 ? "#dc2626" : "#16a34a";
  }
}

// ── FLASH ANIMATION ───────────────────────────────────────
// Briefly highlights the status bar when new prediction arrives
function flashStatusBar() {
  const bar = document.getElementById("simStatusBar");
  if (!bar) return;
  bar.style.transition = "background 0.3s";
  bar.style.background = "#fef9c3";
  setTimeout(function() {
    bar.style.background = "#f9f9f9";
  }, 800);
}

// ── START SIMULATION ──────────────────────────────────────
// Called from main.js on page load
function startSimulation() {
  // Run first prediction immediately so it's not blank
  generateNewPrediction();

  // Then tick every second
  setInterval(simulationTick, 1000);
}
