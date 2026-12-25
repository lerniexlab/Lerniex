<div align="center">
  <img src="./services/web/public/lernix/android-chrome-192x192.png" alt="Lerniex Logo" width="150" />

  # 🚀 Lerniex Platform

  **Next-Generation Code Execution & Sandbox Environment**

  <p>
    Built to safely execute untrusted code at lightning speed, empowering developers and automated systems.
  </p>

  <br />

  [![CI Pipeline](https://github.com/Asif-4520/Lerniex/actions/workflows/ci.yml/badge.svg)](https://github.com/Asif-4520/Lerniex/actions/workflows/ci.yml)
  [![TypeScript](https://badgen.net/badge/TypeScript/Strict/blue?icon=typescript)](https://www.typescriptlang.org/)
  [![Turborepo](https://img.shields.io/badge/Built_with-Turborepo-ef4444?style=flat&logo=turborepo)](https://turbo.build/)
</div>

---

## 🌟 What is Lerniex?

Lerniex is an advanced, OS-agnostic platform engineered specifically for **secure, interactive code execution**. 

At its core, Lerniex solves a massive infrastructural problem: *How do you allow thousands of users to run raw, untrusted code (Python, C++, SQL) on your servers without exposing your system to security breaches or massive AWS bills?*

Our solution is a mathematically secure, dynamically scalable microservice architecture that isolates every single user session in a matter of milliseconds.

## ✨ Key Innovations

- 🛡️ **Absolute Isolation:** We utilize ephemeral Docker containers and highly-restricted PostgreSQL roles to ensure no user can ever break out of their sandbox or view another user's data.
- ⚡ **Lightning Fast:** By keeping our execution engines running warmly in the background, code compilation and execution happens almost instantaneously.
- 🧩 **Microservice Architecture:** The frontend UI, the API backend, and the Sandbox engine are completely decoupled, allowing independent scaling.
- 🔒 **Enterprise-Grade Safety:** The entire codebase is strictly typed in TypeScript and rigidly linted by Biome. Pre-commit hooks guarantee that broken code never makes it to production.

---

## 🛠️ The Technology Stack

We utilized a bleeding-edge, industry-standard stack to ensure this platform can handle real-world traffic.

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend Ecosystem** | Next.js (App Router), React, Tailwind CSS |
| **Backend & APIs** | Fastify, Node.js |
| **Database & Caching**| PostgreSQL, Drizzle ORM, Valkey, ZorixDB |
| **Monorepo Engine** | `pnpm` workspaces, Turborepo |

---

## 🚀 Quick Start Guide

Want to run the entire Lerniex platform on your local machine? It only takes three commands.

*(Requires Node.js 20+, pnpm 12.14+, and Docker).*

```bash
# 1. Clone the repository
git clone https://github.com/Asif-4520/Lerniex.git
cd Lerniex

# 2. Install dependencies, start infrastructure, prepare sandbox images, and build
pnpm setup

# 3. Ignite the Microservices
pnpm dev
```

> **Note for Windows Users:** Our PostgreSQL instance automatically maps to port `8432` to avoid the infamous Hyper-V port collision issues on Windows.

---

## 📖 Documentation

- **[Architecture Deep-Dive](./ARCHITECTURE.md):** Understand exactly how the Fastify API proxies requests to the Sandbox engine.
- **[PostgreSQL Sandbox](./services/api/README.md):** Learn how the API's SQL execution jail works.
- **[Contributing Guide](./CONTRIBUTING.md):** See our Git workflows and PR standards.

<div align="center">
  <br/>
  <i>Crafted with passion for the future of code execution.</i>
</div>
