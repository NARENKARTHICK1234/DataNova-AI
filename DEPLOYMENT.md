# DataNova AI – Deployment Guide

This guide details how to prepare, containerize, and deploy **DataNova AI** to GitHub and **Render** as a single, unified full-stack Web Service.

---

## 1. Local Verification Checklist

Before pushing to GitHub or deploying to Render, verify that all components succeed locally:

1. **Python backend tests:**
   ```bash
   python -m pytest backend/tests
   ```
   *Expected:* 9 passed.

2. **Frontend production build:**
   ```bash
   cd frontend && npm run build && cd ..
   ```
   *Expected:* `frontend/dist` created with `index.html` and bundled assets.

3. **Start Full-Stack Server:**
   ```bash
   uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
   ```
   *Expected:* Browse to `http://localhost:8000` to verify:
   - Route `/` renders the Public Landing Page with the 3D data sphere.
   - Route `/dashboard` renders the Overview Dashboard.
   - Direct refreshing of `/cleaning`, `/eda`, and `/reports` loads properly.
   - Endpoint `http://localhost:8000/api/health` returns HTTP 200:
     ```json
     {"status":"healthy","service":"DataNova AI","version":"2.0.0"}
     ```

---

## 2. GitHub Repository Initialization

Initialize the Git repository and prepare it for remote deployment:

```bash
# 1. Initialize git if not already initialized
git init

# 2. Stage all project files (ignoring node_modules, cache, etc. via .gitignore)
git add .

# 3. Create initial commit
git commit -m "feat: complete DataNova AI platform for THIRANX Internship Task 1"

# 4. Set main branch
git branch -M main

# 5. Connect to your GitHub repository
git remote add origin https://github.com/<your-github-username>/DataNova-AI.git

# 6. Push code to GitHub (Run when approved)
git push -u origin main
```

---

## 3. Production Docker Build & Run (Optional Local Test)

If Docker Desktop is installed, you can build and run the multi-stage container locally:

```bash
# Build Docker image
docker build -t datanova-ai .

# Run Docker container mapping port 8000
docker run -p 8000:8000 -e PORT=8000 datanova-ai
```
Visit `http://localhost:8000` to confirm container health.

---

## 4. Single Render Web Service Deployment

Render automatically detects the root `Dockerfile` and `render.yaml` to build both the React frontend and FastAPI backend inside a single container.

### Option A: Using Render Blueprints (One-Click)

1. Sign in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** and select **Blueprint**.
3. Connect your GitHub repository `DataNova-AI`.
4. Render will read `render.yaml` automatically and configure:
   - **Service Name:** `datanova-ai`
   - **Runtime:** `Docker`
   - **Plan:** `Free`
   - **Region:** `Singapore` (or closest available)
   - **Health Check Path:** `/api/health`
5. Click **Apply**.

---

### Option B: Manual Web Service Setup

If setting up manually without Blueprints:

1. Click **New +** > **Web Service**.
2. Connect your GitHub repository: `DataNova-AI`.
3. Set the following configuration parameters:
   - **Name:** `datanova-ai`
   - **Language:** `Docker`
   - **Branch:** `main`
   - **Region:** Singapore (or Oregon / Frankfurt)
   - **Root Directory:** *(leave blank)*
   - **Dockerfile Path:** `./Dockerfile`
   - **Docker Build Context:** `.`
   - **Instance Type:** `Free`
4. Expand **Advanced Settings**:
   - **Health Check Path:** `/api/health`
   - **Auto-Deploy:** `Yes`
5. Click **Create Web Service**.

---

## 5. Post-Deployment Verification

Once Render finishes the build (typically 2–3 minutes):
1. Note the generated public URL: `https://datanova-ai-<random-hash>.onrender.com`.
2. Verify the health endpoint: `https://<your-app>.onrender.com/api/health`.
3. Navigate to all key routes directly to confirm SPA routing:
   - `https://<your-app>.onrender.com/` (Public Landing Page)
   - `https://<your-app>.onrender.com/dashboard` (Executive Dashboard)
   - `https://<your-app>.onrender.com/cleaning` (Cleaning Studio)
   - `https://<your-app>.onrender.com/reports` (PDF Report Download)
4. Download the official PDF report to verify ReportLab and Matplotlib server-side rendering in production.
