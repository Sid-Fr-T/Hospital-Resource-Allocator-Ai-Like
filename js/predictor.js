// ── PREDICTOR.JS ─────────────────────────────────────────
// Handles the Inflow Predictor tab.
// User picks day type, time of day, and condition →
// app predicts total patients + shows hourly bar chart.

// Base patient arrival patterns per hour
// Each array = number of patients arriving each hour in that slot
const basePatterns = {
  weekday: {
    morning:   [8, 12, 18, 24, 28, 22],  // 6am to 11am
    afternoon: [20, 22, 18, 15, 14, 16], // 12pm to 5pm
    evening:   [18, 20, 16, 14],         // 6pm to 9pm
    night:     [7,  5,  4,  4]           // 10pm to 1am
  },
  weekend: {
    morning:   [5,  8,  12, 16, 18, 15],
    afternoon: [14, 18, 20, 19, 16, 14],
    evening:   [20, 22, 18, 15],
    night:     [8,  6,  5,  4]
  }
};

// Multipliers for special conditions
// e.g. flu season increases patient load by 45%
const seasonMultiplier = {
  normal:   1.0,
  flu:      1.45,
  heatwave: 1.3,
  festival: 1.2
};

// Hour labels for each time slot
const timeLabels = {
  morning:   ["6am", "7am", "8am",  "9am", "10am", "11am"],
  afternoon: ["12pm","1pm", "2pm",  "3pm", "4pm",  "5pm"],
  evening:   ["6pm", "7pm", "8pm",  "9pm"],
  night:     ["10pm","12am","2am",  "4am"]
};

// Decides load level based on total predicted patients
function getLoadLevel(total) {
  if (total >= 100) return { label: "High load",   cls: "badge-danger", color: "#dc2626" };
  if (total >= 60)  return { label: "Medium load", cls: "badge-warn",   color: "#d97706" };
  return                   { label: "Low load",    cls: "badge-ok",     color: "#16a34a" };
}

// Main function — reads dropdowns, calculates prediction, updates UI
function updatePredictor() {
  const day    = document.getElementById("daySelect").value;
  const time   = document.getElementById("timeSelect").value;
  const season = document.getElementById("seasonSelect").value;

  // Apply season multiplier to base pattern
  const mult   = seasonMultiplier[season];
  const hours  = timeLabels[time];
  const values = basePatterns[day][time]
                  .slice(0, hours.length)
                  .map(function(v) { return Math.round(v * mult); });

  // Total predicted patients for this time window
  const total  = values.reduce(function(a, b) { return a + b; }, 0);
  const maxVal = Math.max(...values);
  const load   = getLoadLevel(total);

  // Update the big number
  const predCount = document.getElementById("predCount");
  predCount.textContent = total;
  predCount.style.color = load.color;

  // Update the badge
  const badge = document.getElementById("loadBadge");
  badge.textContent = load.label;
  badge.className   = "badge " + load.cls;

  // Update the description text
  const descs = {
    "High load":   "High strain expected. Alert staff and prepare additional resources immediately.",
    "Medium load": "Moderate patient volume. Monitor resources closely throughout the shift.",
    "Low load":    "Low volume expected. Normal operations, no immediate action needed."
  };
  document.getElementById("resultDesc").textContent = descs[load.label];

  // Build the hourly bar chart
  const container = document.getElementById("chartBars");
  container.innerHTML = ""; // clear previous bars

  values.forEach(function(val, i) {
    const pct = Math.round((val / maxVal) * 100);

    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML = `
      <span class="bar-hour">${hours[i]}</span>
      <div class="bar-track">
        <div class="bar-inner" style="width:${pct}%; background:${load.color}22;">
          <span class="bar-val" style="color:${load.color};">${val}</span>
        </div>
      </div>
    `;
    container.appendChild(row);
  });
}

// Attach change listeners to all 3 dropdowns
function initPredictor() {
  document.getElementById("daySelect").addEventListener("change", updatePredictor);
  document.getElementById("timeSelect").addEventListener("change", updatePredictor);
  document.getElementById("seasonSelect").addEventListener("change", updatePredictor);

  // Run once on load so the chart isn't empty
  updatePredictor();
}