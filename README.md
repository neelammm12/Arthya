<div align="center">

# Arthya

**Money, in plain sight.** A private, self-hosted personal finance platform and ledger.

[![Runtime](https://img.shields.io/badge/Runtime-Node.js%2022.14+-ea580c?style=flat-square&labelColor=1c1917)](https://nodejs.org/)
[![Framework](https://img.shields.io/badge/Framework-Next.js%2015.5-ea580c?style=flat-square&labelColor=1c1917)](https://nextjs.org/)
[![Database](https://img.shields.io/badge/Database-SQLite%20(WAL)-ea580c?style=flat-square&labelColor=1c1917)](https://nodejs.org/api/sqlite.html)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero%20External%20APIs-ea580c?style=flat-square&labelColor=1c1917)](#tech-stack)
[![License](https://img.shields.io/badge/License-MIT-ea580c?style=flat-square&labelColor=1c1917)](LICENSE)

<br />

<img src="preview.png" width="100%" alt="Arthya Dashboard Preview" />

<br />

Arthya is an autonomous, self-hosted money workspace engineered for total financial visibility and complete data sovereignty. It unifies multi-account tracking, deterministic integer-based ledger accounting, recurring cash flow automation, and real-time analytics into a single local-first architecture.

</div>

---

## 🛠 Tech Stack

| Layer | Tools & Versions | Architectural Rationale |
| :--- | :--- | :--- |
| **Frontend** | Next.js 15.5 (App Router), React 19.2 | High-throughput server component rendering with zero client-side layout waterfalls. |
| **UI / Design** | Tailwind CSS v4, Motion 14, beUI Components | Hardware-accelerated fluid motion, strict "Paper & Ember" palette, bundled offline fonts. |
| **Backend Core** | Node.js 22.14 LTS (Server Actions) | Zero-API-layer RPC execution eliminating REST/GraphQL transport overhead and serialization latency. |
| **Dependencies** | Lean footprint (Zero ORM, Zero Cloud SDKs) | Complete offline operation with no third-party telemetry, tracking, or network dependencies. |
| **Database** | Native `node:sqlite` (DatabaseSync, WAL mode) | Sub-millisecond synchronous transactions, strict typing, and zero native build toolchains. |
| **Security / Auth** | Native `node:crypto` (scrypt, timing-safe, HTTP-only) | Memory-hard password hashing, in-memory rate limiting, and encrypted session management. |
| **Output / Media** | RFC-4180 CSV Exporter, Viewport Privacy Filter | Frictionless financial data exportability and ephemeral screen-share obfuscation. |

---

## ✨ Features

- **Deterministic Multi-Account Ledger**: Manage checking, savings, and liquid accounts with strictly validated cent-denominated integer arithmetic to prevent floating-point inaccuracies.
- **Automated Recurring Engine**: Process scheduled income and expense intervals (daily, weekly, monthly, yearly) on workspace access without background daemon dependencies.
- **Dynamic Cash Flow & Budget Analytics**: Real-time spending donut charts and multi-month comparative bar charts delivering instantaneous burn-rate tracking against monthly targets.
- **Ephemeral Screen-Share Privacy**: One-click UI masking instantaneously obfuscates monetary balances and chart metrics, enabling presentations without sensitive data exposure.
- **Sovereign Local Persistence**: Zero third-party telemetry, analytics services, or cloud databases; all financial data remains strictly within your host filesystem.
- **Data Portability & Complete Control**: Full RFC-4180 CSV ledger export and one-step cryptographic profile deletion adhering to strict data sovereignty practices.

---

## 🚀 Quickstart

### Prerequisites
- **Node.js**: `v22.14.0` or higher
- **Package Manager**: `npm v10.0.0+`

### Setup & Run
```sh
# 1. Install dependencies
npm ci

# 2. Build for production
npm run build

# 3. Start local server
npm start
```

Access the application at [http://127.0.0.1:3000](http://127.0.0.1:3000). The embedded SQLite database initializes automatically upon first launch.

### Development & Verification
```sh
npm run dev           # Start hot-reloading development server
npm run check:palette # Verify Paper & Ember color token adherence
npm run lint          # Run palette verification and ESLint suite
```

---

## ⚙️ Configuration

Arthya operates with zero mandatory configuration. You can customize the runtime environment using standard variables:

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `ARTHYA_DB_PATH` | `.arthya/arthya.sqlite` | Filesystem path for the embedded SQLite database file. |
| `PORT` | `3000` | Port number on which the application server listens. |
| `HOST` | `127.0.0.1` | Network interface binding (`0.0.0.0` to permit local area network access). |
| `NODE_ENV` | `production` | Runtime mode (`development`, `production`, or `test`). |

---

## 📄 License

Arthya is open-source software licensed under the [MIT License](LICENSE).
