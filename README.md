# 🛰️ LevelOne | Mobile Asset Monitor
> **Industrial-Grade HaaS Telemetry for Fleet Operations**

[![Status](https://img.shields.io/badge/Status-Beta-blue.svg)]()
[![Platform](https://img.shields.io/badge/Platform-React--Native-61DAFB.svg)]()
[![Company](https://img.shields.io/badge/Provider-ScoreKings%20LLC-orange.svg)]()

---

## 📋 Executive Summary
**LevelOne** is the frontline interface of the LevelOne ecosystem. It bridges the gap between raw hardware telemetry and actionable business intelligence. Designed for the rugged requirements of Smyrna-based logistics and construction, it provides a "Single Source of Truth" for bulk fuel inventory.

### Key Capabilities:
* **Live Pulse:** 5-second polling intervals via `server-core-1`.
* **Precision Math:** Conversion of ultrasonic `mm` data into US Gallons.
* **Hardware Health:** Real-time tracking of battery voltage ($v$) and signal attenuation ($dBm$).
* **Critical Thresholds:** Visual UI states for emergency low-fuel levels (<20%).

---

## 🏗️ Technical Architecture

### The "Server Core" Stack
| Layer | Technology | Role |
| :--- | :--- | :--- |
| **Mobile** | React Native / Expo | User Dashboard & Alerts |
| **Backend** | Node.js / Express | The "Server-Core-1" Engine |
| **Firmware** | C++ / ESP32 | Edge-Node Telemetry |
| **Network** | REST API | Data Handshake |

---

## 🛠️ Installation & Setup

### 1. Environment Configuration
To point the mobile app to your local "Server Core" server, update the `API_URL` in `App.js`:

```javascript
// Locate this line in App.js
const API_URL = '[http://192.168.](http://192.168.)x.x:3001/api/v1/assets';
