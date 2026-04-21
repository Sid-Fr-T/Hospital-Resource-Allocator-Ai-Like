// ── MAIN.JS ──────────────────────────────────────────────
// Entry point of the app.
// 1. Sets up tab switching
// 2. Sets up dark mode toggle
// 3. Calls init functions from all other JS files

// ── TAB SWITCHING ─────────────────────────────────────────
function initTabs() {
  const tabs = document.querySelectorAll(".tab");

  tabs.forEach(function(tab) {
    tab.addEventListener("click", function() {
      document.querySelectorAll(".tab").forEach(function(t) {
        t.classList.remove("active");
      });
      document.querySelectorAll(".tab-panel").forEach(function(p) {
        p.classList.remove("active");
      });
      tab.classList.add("active");
      const targetId = "tab-" + tab.getAttribute("data-tab");
      document.getElementById(targetId).classList.add("active");
    });
  });
}

// ── DARK MODE TOGGLE ──────────────────────────────────────
function toggleTheme() {
  const body  = document.body;
  const icon  = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");
  const isDark = body.classList.toggle("dark");

  icon.textContent  = isDark ? "☀️" : "🌙";
  label.textContent = isDark ? "Light mode" : "Dark mode";

  localStorage.setItem("theme", isDark ? "dark" : "light");
}

// ── START EVERYTHING ──────────────────────────────────────
document.addEventListener("DOMContentLoaded", function() {

  // Restore saved theme
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    document.getElementById("themeIcon").textContent  = "☀️";
    document.getElementById("themeLabel").textContent = "Light mode";
  }

  initTabs();
  buildDashboard();
  initPredictor();
  initAllocator();

  console.log("Hospital Resource Load Balancer — app loaded successfully!");
});