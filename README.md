# DataNova AI – Intelligent Data Cleaning, Visualization & Insight Platform

> **Clean Data. Discover Patterns. Visualize Intelligence.**  
> Built for **THIRANX Data Science Internship Task 01: Data Cleaning & Visualization Project**  
> **Due Date:** 04 December 2026 | **Domain:** Data Science

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/Frontend-React%2018%20%7C%20TypeScript-61DAFB.svg?style=flat&logo=react)](https://react.dev)
[![Three.js](https://img.shields.io/badge/3D-Three.js-black.svg?style=flat&logo=three.js)](https://threejs.org)
[![Tailwind CSS](https://img.shields.io/badge/Design-Tailwind%20CSS-38B2AC.svg?style=flat&logo=tailwind-css)](https://tailwindcss.com)
[![Docker](https://img.shields.io/badge/Deployment-Docker%20%7C%20Render-2496ED.svg?style=flat&logo=docker)](https://docker.com)
[![Python](https://img.shields.io/badge/Python-3.12-3776AB.svg?style=flat&logo=python)](https://python.org)

---

## 1. Project Overview & Official Problem Statement

In real-world data science workflows, raw incoming datasets are rarely analysis-ready. They exhibit critical hygiene defects including missing values, redundant duplicates, unstandardized currency strings, mixed date syntax, and statistical outliers that heavily bias predictive models.

**DataNova AI** is an enterprise-grade, multi-page Data Science web application built to address the **THIRANX Data Science Internship Task 1**:
- **Official Problem Statement:** Work on a raw dataset to clean, process, and visualize insights.
- **Official Key Features:** Handle missing values, outliers, and duplicates using Python libraries (Pandas, NumPy, Matplotlib, Seaborn) and create dashboards or visual reports of key findings.
- **Expected Outcome:** Master data preprocessing, statistical validation, exploratory data analysis (EDA), and data storytelling.

---

## 2. 15 Independent Multi-Page Architecture

DataNova AI features 15 dedicated, route-specific pages powered by **React Router DOM v6**:

| # | Route | Page Title | Key Capabilities |
|---|---|---|---|
| **01** | `/` | **Landing Page** | Cinematic 3D interactive data sphere, floating KPI cards, feature matrix, THIRANX Task 1 attribution |
| **02** | `/dashboard` | **Overview Dashboard** | Real-time dataset KPI counters, quality score donut, completeness gauge, null distributions |
| **03** | `/datasets` | **Dataset Ingestion** | Drag-and-drop CSV/Excel/JSON upload, synthetic Indian retail dataset reloader, searchable data table |
| **04** | `/profiling` | **Data Profiling** | Automated statistical profiling, five-number summary (Q1, Median, Q3), skewness, kurtosis, and cardinality |
| **05** | `/cleaning` | **Cleaning Studio** | Interactive 8-stage cleaning pipeline with non-destructive undo/redo stack, version resets & audit trail |
| **06** | `/missing-values` | **Missing Values** | Missing value matrix, 7 imputation strategies (mean, median, mode, constant, ffill, bfill, drop) |
| **07** | `/duplicates` | **Duplicate Detection** | Exact & subset-key deduplication, group cluster inspection, first/last retention controls |
| **08** | `/outliers` | **Outlier Detection** | Anomaly detection via Interquartile Range (IQR), Z-Score deviation, and Scikit-learn Isolation Forest |
| **09** | `/transformation` | **Transformation** | Date format standardization (YYYY-MM-DD), currency symbol parsing, text normalization, Min-Max & Z-Score scaling |
| **10** | `/eda` | **Exploratory EDA** | Bivariate category revenue, monthly time-series seasonality, scatter distributions, Seaborn correlation heatmap |
| **11** | `/visualizations` | **Visual Studio** | Custom chart builder with dynamic dimension binding (Bar, Line, Area, Donut) and real-time aggregation |
| **12** | `/insights` | **Smart Insights** | Automated pattern discovery, business recommendations, and a 5-chapter Data Storytelling narrative |
| **13** | `/comparison` | **Quality Compare** | Empirical before-and-after scorecard measuring data quality uplift across 4 dimensions |
| **14** | `/reports` | **Reports & Export** | Cleaned dataset exports (CSV, Excel, JSON), Python chart images (PNG), and ReportLab analytical PDF report |
| **15** | `/settings` | **Platform Settings** | Dark/Light themes, accent color swatches, glassmorphism blur intensity, algorithm parameter defaults |

---

## 3. Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript & Vite
- **3D Visualization:** Three.js (Procedural 3D data sphere, orbital rings, rotating nodes, mouse parallax)
- **Styling:** Tailwind CSS with futuristic glassmorphism cards and neon glow borders
- **Interactive Charts:** Recharts (Bivariate bars, time-series areas, quality score donuts, scatter plots)
- **Icons & Motion:** Lucide React & Framer Motion
- **Navigation:** React Router DOM v6 with deep-linking & direct URL refresh support

### Backend
- **Framework:** FastAPI (Python 3.12) & Uvicorn ASGI Server
- **Data Preprocessing:** Pandas & NumPy
- **Machine Learning:** Scikit-learn (`IsolationForest`)
- **Statistical Analytics:** SciPy (`stats.skew`, `stats.kurtosis`, `stats.mode`)
- **Server-Side Visualizations:** Matplotlib & Seaborn (`Agg` headless rendering)
- **Report Generation:** ReportLab (Formatted multi-page analytical PDF)
- **Validation:** Pydantic v2 schemas

---

## 4. Realistic Synthetic Dataset Generation

To demonstrate realistic data quality challenges, the platform includes a synthetic Indian retail transaction corpus generated with reproducible random seed 42:
- **File:** `data/raw_retail_dataset.csv` (10,867 records, 22 columns)
- **Reference Clean Dataset:** `data/reference_clean_dataset.csv` (10,500 baseline records)
- **Corruption Manifest:** `data/corruption_manifest.csv` (7,271 documented injected anomalies)

### Injected Data Hygiene Issues:
1. **Direct & Marker Missing Values (~5-7%):** Empty cells, `NULL`, `NaN`, `N/A`, `Unknown`, `None`, `-999`.
2. **Redundant Exact Duplicates (~3.5%):** Identical transaction rows across all dimensions.
3. **Statistical Outliers (~3%):** Extreme anomalies in `sales_amount`, invalid customer ages (`-8`, `142`), ratings outside `[1, 5]`, and delivery days (`180`).
4. **Format Inconsistencies (~8%):** Currency symbols (`₹1,299.00`, `Rs. 450`), mixed date formats (`DD/MM/YYYY`, `MM-DD-YYYY`, `DD-Mon-YYYY`), and leading/trailing whitespace.

---

## 5. Transparent Data Quality Score Formula

The platform computes an objective, weighted Data Quality Score (0–100%):

$$\text{Data Quality Score} = (0.35 \times \text{Completeness}) + (0.25 \times \text{Uniqueness}) + (0.25 \times \text{Validity}) + (0.15 \times \text{Consistency})$$

- **Completeness (35%):** Ratio of non-missing cells to total matrix cells.
- **Uniqueness (25%):** Proportion of unique rows relative to total rows.
- **Validity (25%):** Compliance with domain rules (ratings $\in [1, 5]$, age $\in [18, 100]$, discounts $\in [0, 100]\%$).
- **Consistency (15%):** Frequency of standardized text casing, trimmed padding, and valid date syntaxes.

---

## 6. Jupyter Notebook & Local Execution

The project includes a reproducible Jupyter Notebook demonstrating the complete Python data cleaning workflow:
- **File:** `notebooks/DataNova_Data_Cleaning_and_EDA.ipynb`

### Local Execution Steps:

```bash
# 1. Clone the repository
git clone https://github.com/your-username/DataNova-AI.git
cd DataNova-AI

# 2. Setup Python environment
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r backend/requirements.txt

# 3. Generate datasets and run validation tests
python scripts/generate_dataset.py
python scripts/validate_dataset.py
python -m pytest backend/tests

# 4. Build frontend bundle
cd frontend
npm install
npm run build
cd ..

# 5. Start unified full-stack server
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000
```
Open **`http://localhost:8000`** in your browser. All 15 frontend routes and backend APIs run through this single port!

---

## 7. Single Render Web Service Deployment

DataNova AI is architected to deploy as a **single Render Web Service** using the root `Dockerfile` and `render.yaml` blueprint:
- **No separate hosting required:** React production assets are served directly through FastAPI.
- **SPA Fallback:** All 15 routes support direct browser navigation and page refreshing.
- **Ephemeral Storage Safe:** Embedded synthetic datasets remain intact across container cold starts.
- **Zero Paid Dependencies:** Runs completely within free cloud resource limits.

---

## 8. THIRANX Internship Submission Attribution

This project is submitted by the intern for **THIRANX Data Science Internship Task 01**.
All retail transaction records, customer names, and contact identifiers are synthetic and generated purely for educational and analytical demonstration.
live website url:https://datanova-ai-3dnf.onrender.com/profiling
