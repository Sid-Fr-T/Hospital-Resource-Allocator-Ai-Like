// ── ALERTS.JS ────────────────────────────────────────────
// Handles the Alerts tab.
// Called by updateAllocator() every time a slider moves.
// Checks current resource values against thresholds →
// generates color-coded alert cards + updates the alert count badge.

// Builds and renders all alerts based on current resource values
// Parameters come directly from allocator.js when sliders change
function updateAlerts(beds, docs, nurses, patients, critCount, icuAvail, orAvail) {
  const alerts  = [];

  // ── Check each resource and push alerts if needed ──

  // Bed shortage
  if (beds < patients) {
    alerts.push({
      type:  "critical",
      title: "Bed shortage detected",
      msg:   `Only ${beds} beds available but ${patients} patients predicted. Immediate reallocation required.`
    });
  }

  // Doctor shortage
  if (docs < Math.ceil(patients / 10)) {
    alerts.push({
      type:  "critical",
      title: "Doctor shortage",
      msg:   `${docs} doctors on duty — need at least ${Math.ceil(patients / 10)} for the predicted patient load.`
    });
  }

  // Nurse shortage
  if (nurses < Math.ceil(patients / 4)) {
    alerts.push({
      type:  "warning",
      title: "Nurse capacity low",
      msg:   `${nurses} nurses available, ${Math.ceil(patients / 4)} required. Consider calling in additional staff.`
    });
  }

  // ICU pressure
  if (icuAvail < Math.ceil(patients * 0.1)) {
    alerts.push({
      type:  "warning",
      title: "ICU pressure risk",
      msg:   `ICU estimated at ${icuAvail} beds. Up to ${Math.ceil(patients * 0.1)} may be needed based on patient volume.`
    });
  }

  // OR room pressure
  const neededOR = Math.ceil(patients * 0.05);
  if (orAvail < neededOR) {
    alerts.push({
      type:  "warning",
      title: "Operating room shortage",
      msg:   `Only ${orAvail} OR rooms available. Up to ${neededOR} may be needed for predicted patient load.`
    });
  }

  // High occupancy info
  if (beds >= patients && docs >= Math.ceil(patients / 10)) {
    alerts.push({
      type:  "info",
      title: "Resources within range",
      msg:   `Bed and doctor levels are currently meeting predicted demand. Continue monitoring.`
    });
  }

  // All clear
  if (critCount === 0) {
    alerts.push({
      type:  "ok",
      title: "All resources sufficient",
      msg:   "Current capacity meets predicted patient demand across all categories. No action needed."
    });
  }

  // ── Update the alert count badge on the tab ──
  const urgentCount = alerts.filter(function(a) {
    return a.type === "critical" || a.type === "warning";
  }).length;

  document.getElementById("alertCount").textContent = urgentCount;

  // ── Render alert cards ──
  const list = document.getElementById("alertList");
  list.innerHTML = ""; // clear old alerts

  if (alerts.length === 0) {
    list.innerHTML = `
      <div class="alert-item alert-ok">
        <div class="alert-head">
          <span class="alert-title alert-title-ok">No active alerts</span>
        </div>
        <p class="alert-msg">Everything is running smoothly.</p>
      </div>
    `;
    return;
  }

  alerts.forEach(function(a) {
    const div = document.createElement("div");
    div.className = `alert-item alert-${a.type}`;
    div.innerHTML = `
      <div class="alert-head">
        <span class="alert-title alert-title-${a.type}">${a.title}</span>
        <span class="alert-time">Just now</span>
      </div>
      <p class="alert-msg">${a.msg}</p>
    `;
    list.appendChild(div);
  });
}