# 🛰️ LevelOne | Mobile Asset Monitor
> **Industrial-Grade HaaS Telemetry for Municipal and Industrial Infrastructure**

[![Status](https://img.shields.io/badge/Status-Beta-blue.svg)]()
[![Platform](https://img.shields.io/badge/Platform-React--Native-61DAFB.svg)]()
[![Company](https://img.shields.io/badge/Provider-LevelOne-orange.svg)]()

---

## 📋 Executive Summary
**LevelOne** is the frontline interface of the LevelOne ecosystem. It bridges the gap between raw hardware telemetry and actionable business intelligence. Designed for the rugged requirements of industrial monitoring and government municipalities, it provides a "Single Source of Truth" for critical infrastructure data, such as live water system pressure.

### Key Capabilities:
* **Live Pulse:** 5-second polling intervals via `server-core-1`.
* **Multimodal Sensor Integration:** Live tracking of system pressure (PSI) and conversion of ultrasonic `mm` data into US Gallons.
* **Hardware Health:** Real-time diagnostics tracking battery voltage and signal attenuation (RSSI) for edge devices like the SignalFire Ranger.
* **Geospatial Command:** High-level map interface for tracking distributed node networks across utility sectors.

---

## 📱 Interface Preview

### Geospatial Command Center
*Interactive map view allowing operators to monitor the status of distributed assets in real-time, pinpointing specific nodes like the East Point Central Tower.*

<img width="250" height="540" alt="image" src="https://github.com/user-attachments/assets/636fd163-c721-47c5-9eb2-6b1b06cf454d" />


### Node Telemetry Dashboard
*Deep-dive analytics for individual nodes, featuring 24-hour statistical performance overlays, peak/min threshold tracking, and live hardware diagnostics.*

<img width="250" height="540" alt="Simulator Screenshot - iPhone 17 Pro Max - 2026-05-19 at 17 45 05" src="https://github.com/user-attachments/assets/f3ef29a4-84a5-49c3-b247-c88ae15dcbd0" />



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
```

### 2. Running the Client
```bash
# Install dependencies
npm install

# Start the Expo bundler
npx expo start
```

---

**Author:** Quinton Mills  
*Full-Stack Software Engineer & Founder of LevelOne*
