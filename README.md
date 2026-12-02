# White Caves Real Estate LLC — Mobile App (AEGIS V6.0)

[![CI](https://github.com/arslan9024/White-Caves-Mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/arslan9024/White-Caves-Mobile/actions/workflows/ci.yml)
![RERA ORN](https://img.shields.io/badge/RERA%20ORN-44483-E31E24?style=flat-square)
![DET License](https://img.shields.io/badge/DET%20License-1388443-0F172A?style=flat-square)
![AEGIS](https://img.shields.io/badge/AEGIS-V6.0%20Sovereign-10B981?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square)

Enterprise **Expo + React Native + TypeScript** mobile application for **White Caves Real Estate LLC** brokers and clients, governed by **AEGIS V6.0 (`AEG-001` – `AEG-046`)** and connected to **`White-Caves-Server` (`:5000`)**.

---

## Architecture Overview

| Layer | Path | Governance / Pattern |
| :--- | :--- | :--- |
| **Routing & Screens** | `app/` | Expo Router file-based routing (`(tabs)`, `properties/[id]`, `linda`, `login`) |
| **Context Triad** | `src/contexts/` | `AEG-041`: Strictly `ThemeContext`, `LanguageContext` (EN/AR RTL), `CurrencyContext` (AED/USD/EUR/GBP) |
| **OOP Services** | `src/services/` | `AEG-046`: `authSession.service.ts` (23-role RBAC + SecureStore), `api.ts`, `biometricAuth.service.ts` |
| **Pure FP Utilities** | `src/utils/` | `AEG-046` & `AEG-043-P`: `realEstateMath.fp.ts`, `privacyMask.fp.ts`, `snaggingReport.fp.ts` |
| **Shared Contracts** | `shared/contracts/` | Synced `openapi.json`, `akoyaPmsCodec.fp.ts`, `ports.manifest.json` from `White-Caves-Server` |
| **Governance Scripts** | `scripts/` | `check-limits.ts` (`< 350` lines), `verify-contracts.ts`, `aegis-compliance.ts` |

---

## Quick Commands

```bash
npm ci                    # Install dependencies
npm run typecheck         # Strict TypeScript check (tsc --noEmit)
npm run check:limits      # AEG-042: Enforce < 350 lines per non-test source file
npm run lint              # ESLint strict TypeScript + React Native
npm test                  # Vitest unit & contract parity suite (with V8 coverage)
npm run aegis:compliance  # Verify AEG-001..AEG-046, Context Triad, and secret safety
```
