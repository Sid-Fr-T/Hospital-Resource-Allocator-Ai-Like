# 🏥 Hospital Resource Allocator AI-Like

> An AI-powered hospital resource allocation system with a real-time web dashboard and Android mobile app.

![GitHub Pages](https://img.shields.io/badge/Live-GitHub%20Pages-brightgreen)
![Platform](https://img.shields.io/badge/Platform-Web%20%7C%20Android-blue)
![Tech](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS%20%7C%20Kotlin-orange)

---

## 🌐 Live Demo

👉 **[View Live Dashboard](https://sid-fr-t.github.io/Hospital-Resource-Allocator-Ai-Like/)**

---

## 📌 Problem Statement

Imbalanced resource allocation in hospitals leads to poor patient care and delayed treatment. Hospitals need a system that **predicts patient inflow** and **dynamically suggests** how to allocate beds, staff, and equipment — before a crisis happens.

---

## ✨ Features

### 🖥️ Web Dashboard
- **Dashboard Tab** — 6 resource cards (Beds, ICU, Doctors, Nurses, Ventilators, OR Rooms) with color-coded status and progress bars
- **Inflow Predictor Tab** — Predicts total patient inflow based on day type, time of day, and condition (flu/heatwave/festival) with an hourly bar chart
- **Allocator Tab** — 6 sliders for current capacity with gap analysis and auto recommendations
- **Alerts Tab** — Auto-generated critical/warning/info/ok alerts with live count badge
- **Dark Mode** — Full CSS variable system with toggle, saved to localStorage
- **Live Cloud Sync** — Every slider change pushes data to JSONBin.io via PUT request

### 📱 Android App (HealthBuddy)
- City selection screen (Maharashtra default)
- Hospital list with bed availability and status cards
- Hospital detail screen with live resource data from the dashboard
- Auto-refresh every 30 seconds + manual refresh button

---

## 🔗 How Everything Connects

```
Dashboard sliders change
        ↓
allocator.js → PUT request to JSONBin
        ↓
JSONBin.io stores latest resource data
        ↓
Node.js server fetches from JSONBin
        ↓
Android app fetches from Node.js (every 30s)
        ↓
Hospital resource cards update in app
```

---

## 🧠 Allocation Logic

| Resource | Rule |
|----------|------|
| Doctors | 1 per 10 patients |
| Nurses | 1 per 4 patients |
| ICU Beds | 10% of total patients |
| Surgery (OR) | 5% of total patients |

**Season multipliers:**
- 🤧 Flu season — 1.45x
- 🌡️ Heatwave — 1.30x
- 🎉 Festival — 1.20x

---

## 🛠️ Tech Stack

### Web Dashboard
| Technology | Purpose |
|------------|---------|
| HTML | Page structure and layout |
| CSS | Styling + dark mode via CSS variables |
| Vanilla JavaScript | All logic (5 modules) |
| JSONBin.io | Free cloud JSON storage |
| GitHub Pages | Free website hosting |

### Android App
| Technology | Purpose |
|------------|---------|
| Kotlin + Jetpack Compose | Frontend UI |
| Retrofit | HTTP client |
| Node.js | Middleware server |

---

## 📁 Project Structure

```
hospital-demo/
├── index.html          ← Structure, tabs, all HTML elements
├── css/
│   └── style.css       ← Styling + dark mode
└── js/
    ├── main.js         ← Entry point, tab switching, dark mode toggle
    ├── dashboard.js    ← Resource cards, real-time sync
    ├── predictor.js    ← Inflow prediction + hourly chart
    ├── allocator.js    ← Slider logic, gap analysis, JSONBin push
    └── alerts.js       ← Alert generation, badge count
```

---

## 🚀 Getting Started

### Web Dashboard
1. Clone the repo
   ```bash
   git clone https://github.com/Sid-Fr-T/Hospital-Resource-Allocator-Ai-Like.git
   ```
2. Open `index.html` in your browser or use Live Server in VS Code

### Android App
1. Open the project in Android Studio
2. Update the server URL in `RetrofitClient.kt`
3. Run on emulator or physical device

---

## 👨‍💻 Author

**Siddharth W. Tadulwar**  
GitHub: [@Sid-Fr-T](https://github.com/Sid-Fr-T)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
