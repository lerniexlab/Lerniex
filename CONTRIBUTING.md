# Contributing to Lerniex

First off, thank you for considering contributing to Lerniex! We welcome contributions from everyone, especially our core team members. 

This document serves as the absolute standard guide for our **Git Workflow**, **Local Setup**, and **Verification**. Please follow these standard practices to ensure our codebase remains pristine.

---

## 🏗 1. The Standard Git Workflow (Forking & Branching)

To maintain a clean and conflict-free `main ` branch, we use a strict Fork and Pull Request workflow. **You will never push directly to the main repository.**

### Step 1: Fork the Repository
1. Navigate to the main Lerniex GitHub repository.
2. Click the **"Fork"** button in the top right corner.
3. This creates a personal copy of the repository under your GitHub account.

### Step 2: Clone Your Fork Locally
Clone *your* fork to your local machine (replace `YOUR_USERNAME` with your GitHub username):
```bash
git clone https://github.com/YOUR_USERNAME/Lerniex.git
cd Lerniex
```
Next, add the original upstream repository so you can pull in the latest changes from the team:
```bash
git remote add upstream https://github.com/Asif-4520/Lerniex.git
```

### Step 3: Keeping Your Fork Synced
Before starting any new work, always ensure your local `main` branch is up to date with the original repository:
```bash
git checkout main
git pull upstream main
git push origin main
```

### Step 4: Branching Strategy (Feature Branches)
Never work on the `main` branch. Always create a **Feature Branch**.
We use strict branch naming conventions:
- `feature/...` for new features (e.g., `feature/user-auth`)
- `bugfix/...` for bug fixes (e.g., `bugfix/sandbox-timeout`)
- `chore/...` for tooling/maintenance (e.g., `chore/update-deps`)

To create and switch to a new branch:
```bash
git checkout -b feature/sandbox-engine
```

### Step 5: Sub-Branching (For Large Features)
If your feature is massive, you can create sub-branches off your main feature branch.
```bash
# You are on feature/sandbox-engine
git checkout -b feature/sandbox-engine-api
# ... do work, commit, then merge back into feature/sandbox-engine
```

---

## 💻 2. Local Development Setup

Once your branch is checked out, set up the project:
```bash
pnpm setup
pnpm dev
```
`pnpm setup` installs the locked workspace dependencies, starts the local infrastructure,
prepares the sandbox images, and builds the workspace. It stops at the first failed step
and prints the command that failed.
*(Review the [README.md](./README.md) for detailed architecture and port mapping).*

---

## 🛡 3. Commit Standards (Conventional Commits)

We use **Conventional Commits**. Every commit message must clearly describe its intent.
Format: `<type>: <description>`

**Allowed Types:**
- `feat:` A new feature (`feat: add python compiler support`)
- `fix:` A bug fix (`fix: resolve docker socket permission crash`)
- `docs:` Documentation changes (`docs: update readme with port mappings`)
- `style:` Formatting, missing semi colons, etc (`style: format with biome`)
- `refactor:` Code changes that neither fix a bug nor add a feature
- `test:` Adding tests

Write your commits like this:
```bash
git commit -m "feat: integrated nodejs 20 execution in sandbox"
```

---

## 🔬 4. Verifying Your Code (CRITICAL)

Before submitting a Pull Request, you **MUST** verify your code. The CI/CD pipeline will automatically block your PR if you skip these steps.

### 🧹 Step 1: Linting and Formatting
We use [Biome](https://biomejs.dev/) to format and lint our codebase.
- **Auto-Fix Styling**: `pnpm format`
- **Run all checks**: `pnpm check` (lint, type checking, and tests)

### 🏗 Step 2: Build Verification
Ensure that the entire monorepo builds successfully.
- **Run Build**: `pnpm build`

---

## 🚀 5. Submitting Your Pull Request (PR)

Once your code is verified locally:

1. **Push your branch to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```
2. **Open the Pull Request**: 
   - Go to the original Lerniex repository on GitHub.
   - Click **"Compare & pull request"**.
   - Fill out the PR template, describing exactly what you changed and why.
3. **Code Review**: 
   - Wait for a core team member (or Code Owner) to review your PR.
   - If changes are requested, simply make the edits locally, commit, and `git push` again. The PR will update automatically.

## 🚨 Troubleshooting

- **"Package not found" errors**: Make sure you ran `pnpm install` from the root directory.
- **"Docker socket permission denied"** (Sandbox Team): Ensure your user is in the `docker` group or run Docker Desktop as administrator.
- **Port conflicts**: Refer to the **Unique Port Mapping** guide in the README.
