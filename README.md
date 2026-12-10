# White Caves Real Estate LLC — Mobile App (`White-Caves-Mobile`) [AEGIS V6.0]

> **Field Agent & Client Super-App** for **White Caves Real Estate LLC** (Dubai, UAE — DET License `1388443` · RERA ORN `44483`).  
> Synchronized with **White-Caves-Server (`:5000`)** and governed by **Aegis-Sterling (AEGIS V6.0)**.

---

## 📱 Core Mobile Capabilities

| Module | Target Users | Features & Backend Contract (`:5000`) |
| :--- | :--- | :--- |
| **Field Viewing & Key Handover** | Leasing & Sales Agents | Offline-first DAMAC Hills 2 / Akoya property checklists, GPS check-in, photo capture, and instant viewing status sync (`POST /api/viewings`). |
| **Lead & WhatsApp Linda Inbox** | Agents & Supervisors | Real-time push alerts for incoming WhatsApp/portal leads (`POST /api/leads`), quick-reply templates, and AI Linda handoff triggers. |
| **PDC Cheque & RERA Calculator** | Agents & Clients | Client-side 1–12 cheque split calculator, RERA Decree 43 renewal estimator, and 5% FTA VAT fee preview (`realEstateMath.fp.ts`). |
| **Public Property Discovery** | Tenants, Buyers, Landlords | Faceted search across Dubai communities with 1-click "Book Viewing" and "WhatsApp Linda" CTAs. |
| **AIAMS Executive Pulse** | Managing Director & 12 Directors | Live 1–12–108 Bhakti Protocol KPIs, agent task telemetry, and critical approval notifications. |

---

## 🏗️ Planned Tech Stack & Architecture

- **Framework:** React Native + Expo SDK (Pure TypeScript `.ts` / `.tsx`)
- **State & Offline Sync:** TanStack Query + Zustand + Local SQLite queue for zero-signal villa viewings in DAMAC Hills 2
- **Realtime:** Socket.io client connected to `White-Caves-Server` (`:5000`)
- **Design System:** White Caves Red (`#E31E24`), Crisp White (`#FFFFFF`), Deep Slate (`#0F172A`), EN/AR RTL layout support

---

## 🛡️ Sovereign Governance (AEGIS V6.0)

| Rule | Standard |
| :--- | :--- |
| **Single-Purpose Ceiling (`AEG-042`)** | Every source file strictly `< 350` lines |
| **Hybrid OOP/FP (`AEG-046`)** | OOP services (`*.service.ts`) for offline sync/sockets; pure FP (`*.fp.ts`) for RERA/PDC math and data codecs |
| **Public Privacy Law (`AEG-043-P`)** | Zero exposure of `doorNumber`, `plotNumber`, `sdNumber`, `municipalityNo`, `dewaPremiseNo`, or landlord personal contacts on unauthenticated/client screens |
| **Secret Protection (`AEG-044`)** | Zero hardcoded keys; runtime environment loaded via secure config |
| **Contract Source** | `shared/contracts/openapi.json` & `ports.manifest.json` synced via `Aegis-Sterling/src/sync/runSync.ts` |

---

## 🔗 Ecosystem Port & Repository Map

| Repository | Canonical Port | Role |
| :--- | :--- | :--- |
| `White-Caves-Server` | `:5000` | Node 22 / Express / Prisma / MongoDB API & WhatsApp Workers |
| `White-Caves-Frontend` | `:5173` | Internal CRM & AIAMS 1–12–108 Command Center |
| `White-Caves-Web` | `:3001` | Next.js 16 SSR Public Portal (`whitecaves.com`) |
| `White-Caves-Mobile` | Expo / Native | iOS & Android Field Agent + Client App |
| `Aegis-Sterling` | Orchestrator | Sovereign Governance, DAG Runner & Contract Sync |

---

## Contact

- **Managing Director:** Arslan Malik Bashir Ahmad · `arslanmalikgoraha@gmail.com`
- **Portal:** [whitecaves.com](https://whitecaves.com) · **WhatsApp:** `+971 50 511 0636`
- **HQ:** Office D-72, El Shaye - 4 Building, Dubai, UAE
