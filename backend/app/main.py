import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from .routes.api import router as api_router

app = FastAPI(
    title="DataNova AI",
    description="Intelligent Data Cleaning, Visualization & Insight Platform for THIRANX Internship Task 1",
    version="2.0.0"
)

# Enable CORS for local development (Vite frontend on port 5173/3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)

# Production SPA static files mounting
frontend_dist = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../frontend/dist"))
if not os.path.exists(frontend_dist):
    # Fallback to local frontend/dist relative to current working directory
    frontend_dist = os.path.abspath("frontend/dist")

if os.path.exists(frontend_dist):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dist, "assets")), name="assets")
    
    # Catch-all for SPA routes (e.g. /dashboard, /cleaning, etc.)
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Allow API routes to be handled by router
        if full_path.startswith("api"):
            return {"error": "Not Found"}
            
        file_path = os.path.join(frontend_dist, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        # Serve index.html for direct navigation & refresh of all 15 routes
        index_file = os.path.join(frontend_dist, "index.html")
        if os.path.exists(index_file):
            return FileResponse(index_file)
            
        return {"status": "Frontend not built yet. Run npm run build in /frontend."}

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=port, reload=True)
