# 🛰️ LevelOne | Real-Time Water Infrastructure Monitor
> **Enterprise IoT Telemetry Platform for Critical Water Utility Operations**

[![Status](https://img.shields.io/badge/Status-Production-green.svg)]()
[![Platform](https://img.shields.io/badge/Platform-React--Native-61DAFB.svg)]()
[![Purpose](https://img.shields.io/badge/Purpose-Water--District--Operations-0066CC.svg)]()
[![Version](https://img.shields.io/badge/Version-1.0.5-blue.svg)]()

---

## 🚨 The Problem

Water infrastructure operators face a critical blind spot: **detection delays**. When a water main breaks at 2 AM on a Sunday, the system operator doesn't find out until the next day's drive-by inspection. By then, millions of gallons of clean water have been lost, customers are facing empty faucets, and district managers are facing fines and liability.

**Current vulnerabilities:**
- Legacy SCADA systems tied to unsecured municipal networks (cyber-attack surface)
- Power grid dependency (infrastructure failure = complete monitoring blackout)
- Desktop-only interfaces (operators chained to control rooms, unable to respond in field)
- 24+ hour detection latency on critical failures

---

## 💡 The Solution

**LevelOne** is a **mobile-first, cellular-hardened IoT monitoring platform** that gives water operators real-time awareness from anywhere. It eliminates the "midnight nightmare" by:

✅ **10-minute polling intervals** via secure cellular bands (no internet exposure)  
✅ **Battery-independent operation** (multi-year runtime on internal batteries)  
✅ **Mobile field awareness** (clear readings on phones, instant push notifications)  
✅ **Phased integration** (works alongside legacy SCADA without replacement risk)
---

## 📊 Key Capabilities

### Real-Time Liquid Level Tracking
- Continuous pressure and ultrasonic sensor data
- Automatic unit conversion (millimeters → US gallons)
- Trends and 24-hour statistical overlays
- Peak/min threshold alerts

### Hardware Diagnostics
- Battery voltage monitoring (for early replacement planning)
- RSSI/signal attenuation tracking (ensures consistent connectivity)
- Temperature profiling (freeze-condition resilience)
- Automatic calibration verification

### Geospatial Operations Command
- Interactive map interface for distributed node networks
- Real-time status indicators (Online | Warning | Offline)
- Quick-access node cards with live KPIs
- Multi-facility operational overview

### Mobile-First Notification System
- Intelligent alert rules (customizable thresholds per node)
- Instant push notifications to operations teams in field
- No desktop required for awareness or response
- Audit logs for compliance documentation

---

## 📱 Interface Evidence

### Dashboard Overview
This screenshot shows the water tower command dashboard in “god mode” with all monitored assets plotted on a Google Maps-powered view. It demonstrates the platform’s ability to visualize distributed water tower locations, status markers, and live map-based operational awareness.

<img width="250" height="540" alt="image" src="https://github.com/user-attachments/assets/636fd163-c721-47c5-9eb2-6b1b06cf454d" />

### Advanced Analytics
This screenshot shows the analytics view for a SignalFire pressure sensor. It highlights the platform’s ability to gather and display advanced sensor telemetry, including pressure trends, historical performance, and bar-graph summaries for rapid decision-making.

<img width="250" height="540" alt="Simulator Screenshot - iPhone 17 Pro Max - 2026-05-19 at 17 45 05" src="https://github.com/user-attachments/assets/f3ef29a4-84a5-49c3-b247-c88ae15dcbd0" />

## 🏗️ Technical Architecture

### System Stack
| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Mobile Client** | React Native / Expo | Field Operations Dashboard |
| **Backend Engine** | Node.js / Express | Real-time Data Pipeline |
| **Connectivity** | Cellular LTE + Fallback | Secure, Internet-Independent |
| **Hardware** | ESP32 + Custom Firmware (C++) | Edge Node Telemetry Collection |
| **Cloud** | Render / Railway | Scalable API & Data Repository |
| **Mapping** | Google Maps SDK | Geospatial Visualization |
| **Security** | JWT + Cellular Encryption | Enterprise-Grade Access Control |

### Project Structure

```text
iot-dashboard-client/
├── [App.js](http://_vscodecontentref_/0)                          # Root Navigation & Stack Setup
├── [index.js](http://_vscodecontentref_/1)                        # Expo Entry Point
├── [app.json](http://_vscodecontentref_/2)                        # Expo Configuration (iOS/Android)
├── [package.json](http://_vscodecontentref_/3)                    # Dependencies & Build Scripts
├── src/
│   ├── screens/
│   │   ├── LoginScreen.js          # Enterprise Authentication (JWT)
│   │   ├── DashboardScreen.js      # Geospatial Operations Command
│   │   ├── TelemetryScreen.js      # Deep-Dive Node Analytics
│   │   └── SettingsScreen.js       # Preferences & Configuration
│   ├── services/
│   │   └── NotificationManager.js  # Real-Time Alert Dispatch
│   ├── utils/
│   │   └── auth.js                 # Secure Token Management
│   └── navigation/                 # React Navigation Stack
├── assets/                         # Images & UI Resources
├── ios/                            # Native iOS Build (Xcode)
├── android/                        # Native Android Build (Gradle)
└── native configs/                 # Device permissions, provisioning
```
---

## 🔐 Security-First Design

**Problem:** Legacy water systems integrated with municipal networks are vulnerable to ransomware and cyber attacks.

**Solution:** LevelOne uses **private cellular bands** (like bank ATMs) to completely isolate water data from internet threats.

| Security Feature | Implementation |
| :--- | :--- |
| **Network Layer** | Cellular LTE with no internet routing |
| **Authentication** | JWT tokens + refresh cycles |
| **Data Transport** | TLS 1.3 encryption end-to-end |
| **Storage** | Encrypted device keychain (iOS/Android) |
| **Session Management** | 30-minute auto-logout on inactivity |
| **Audit Trail** | All API access logged for compliance |

---

## ⚡ Battery Independence (No Grid Dependency)

**Problem:** Power outages leave operators completely blind.

**Solution:** All sensor hardware runs on internal, engineered multi-year batteries—completely independent from regional power grids.

- **Battery Runtime:** 3-5 years (typical deployment)
- **Power Efficiency:** Ultra-low-power ESP32 firmware (C++)
- **Fallback:** Optional solar trickle-charging for extended sites
- **Monitoring:** Real-time battery voltage alerts prevent unexpected failures

---

## 📱 Mobile-First Operations

**Problem:** Water operators are chained to desks, unable to perform field work while monitoring systems.

**Solution:** LevelOne puts critical readings directly on phones with intelligent notifications.

**Before:** Operator stuck at desk, watching confusing graphs, unable to leave control room  
**After:** Operator in field with clear number on phone, automatically notified of threshold violations

---

## 🛠️ Installation & Setup

### Prerequisites
- **Node.js** 16+ and npm/yarn
- **Expo CLI:** `npm install -g expo-cli`
- **iOS:** Xcode 14+ (macOS only)
- **Android:** Android Studio with SDK 28+

### Quick Start

```# Clone repo
git clone https://github.com/yourusername/iot-dashboard-client.git
cd iot-dashboard-client

# Install dependencies
npm install

# Start development server
npx expo start
```
🔐 Authentication
Production Login
Development Bypass
For testing/demo purposes:
Email:    admin
Password: admin
(Immediately grants dashboard access without authentication server)
## 📊 Core Features Breakdown

### Dashboard Screen (Geospatial Command)
- Live asset map with status color-coding
- Quick-access node cards showing real-time PSI/gallons
- Notification badge for system alerts
- Multi-facility support for large districts

### Telemetry Screen (Deep Analytics)
- 24-hour performance graphs with trend lines
- Peak/min thresholds with historical comparison
- Hardware diagnostics (battery %, RSSI signal, temp)
- Event timeline with operator annotations

### Settings Screen (Configuration)
- Account & permissions management
- Custom alert thresholds per node
- Polling interval adjustment (default: 10 min)
- Notification preferences (SMS, push, email)
- Export compliance logs (for state/federal reporting)

## 🚀 Phased Modernization Roadmap

LevelOne is designed for safe, non-disruptive upgrades alongside existing SCADA:

### Phase 1: Audit
- Identify monitoring dead zones
- Document current polling intervals
- Map legacy sensor locations

### Phase 2: Parallel Installation
- Deploy LevelOne sensors alongside existing SCADA
- Verify data calibration before decommissioning old hardware
- Zero impact to current operations

### Phase 3: Operator Training
- Mobile app navigation training
- Custom alert rule configuration
- Field response protocols

### Phase 4: Compliance Integration
- Automatic telemetry logging for state regulations
- Real-time compliance dashboards
- Audit trail generation for inspections

## 🔄 API Contract

All communication via **Server-Core** REST backend:

| Endpoint | Method | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `/auth/login` | POST | None | Authenticate operator |
| `/assets` | GET | JWT | List all monitored nodes |
| `/assets/{id}` | GET | JWT | Node metadata & location |
| `/telemetry/{id}` | GET | JWT | Time-series pressure/level data |
| `/telemetry/{id}/latest` | GET | JWT | Most recent sensor reading |
| `/notifications` | GET | JWT | Active alerts for operator |
| `/notifications/{id}/acknowledge` | PATCH | JWT | Mark alert as handled |

## 🎯 Ideal Use Cases

- **Municipal Water Districts** (100 – 10,000 service points)
- **Industrial Water Reclamation Facilities**
- **Utility-Scale Pressure Management**
- **Remote / Rural Infrastructure Monitoring**
- **Emergency Response & Storm Incident Management**

## 🛡️ Resilience & Reliability

| Threat | Legacy System | LevelOne Solution |
| :--- | :--- | :--- |
| **Cyber Attack** | Internet-connected = vulnerable | Isolated cellular = secure |
| **Power Outage** | Grid fails = monitoring blind | Internal battery = continuous operation |
| **Operator Mobility** | Desk-bound = delayed response | Mobile alerts = field-enabled response |
| **Detection Latency** | 24+ hours | 10-minute intervals |
| **Integration Risk** | Fork-lift replacement required | Parallel operation supported |

## 🤝 Contributing

Pull requests welcome. Areas for contribution:

- Additional sensor hardware integrations
- Offline-first data caching improvements
- Advanced analytics (machine learning on pressure trends)
- Localization for international water authorities
- Additional notification channels (SMS, email, Slack)

## 📄 License

Proprietary software. All rights reserved.

*Developed for water utility professionals and critical infrastructure operators.*

---

## 🎓 Educational Use

This project demonstrates:
- Real-time IoT data streaming to mobile clients
- Enterprise authentication & token management
- Secure REST API design for sensitive infrastructure
- React Native cross-platform mobile architecture
- Geospatial visualization at scale
- Push notification dispatch systems
- Compliance-ready audit logging

---

**Author:** Quinton Mills  
**Role:** Full-Stack Software Engineer | Forward Deployed Infrastructure Technology  
**Created:** July 2026 | **Version:** 1.0.5

**⚠️ Mission-Critical Infrastructure Software:** *LevelOne is engineered for high-availability water utility operations. All deployments include support, training, and ongoing monitoring.*
