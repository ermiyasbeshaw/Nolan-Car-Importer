# =============================================================================
# Nolan Car Importer Platform - Windows Development Setup Script
# =============================================================================
Write-Host "Starting Nolan Car Importer Platform setup..." -ForegroundColor Green

# ---- Backend ----
Write-Host "Setting up backend..." -ForegroundColor Cyan

if (-not (Test-Path "backend\venv")) {
    python -m venv backend\venv
    Write-Host "Created Python virtual environment" -ForegroundColor Green
}

& backend\venv\Scripts\Activate.ps1

pip install --upgrade pip -q
pip install -r backend\requirements.txt -q
Write-Host "Installed Python dependencies" -ForegroundColor Green

if (-not (Test-Path "backend\.env")) {
    Copy-Item "backend\.env.example" "backend\.env"
    Write-Host "Created backend\.env from example - update values before running" -ForegroundColor Yellow
}

# ---- Frontend ----
Write-Host "Setting up frontend..." -ForegroundColor Cyan
Set-Location frontend
npm install --legacy-peer-deps
Write-Host "Installed Node.js dependencies" -ForegroundColor Green

if (-not (Test-Path ".env.local")) {
    Copy-Item ".env.example" ".env.local"
    Write-Host "Created frontend\.env.local from example" -ForegroundColor Yellow
}
Set-Location ..

# ---- Database (Docker) ----
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "Starting database services with Docker..." -ForegroundColor Cyan
    Set-Location backend
    docker compose up -d db redis meilisearch
    Start-Sleep -Seconds 5
    Set-Location ..
    Write-Host "Database services started" -ForegroundColor Green
} else {
    Write-Host "Docker not found - start PostgreSQL, Redis, Meilisearch manually" -ForegroundColor Yellow
}

# ---- Migrations ----
Write-Host "Running database migrations..." -ForegroundColor Cyan
Set-Location backend
alembic upgrade head
Write-Host "Migrations applied" -ForegroundColor Green

# ---- Seed ----
Write-Host "Seeding database..." -ForegroundColor Cyan
python -m app.db.seed
Write-Host "Database seeded" -ForegroundColor Green
Set-Location ..

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host " Setup complete!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host " Backend:  cd backend; uvicorn app.main:app --reload"
Write-Host " Frontend: cd frontend; npm run dev"
Write-Host ""
Write-Host " Admin:    http://localhost:3000/admin/dashboard"
Write-Host " API Docs: http://localhost:8000/docs"
Write-Host ""
Write-Host " Default admin: admin@nolanimporter.com / Admin@123456" -ForegroundColor Yellow
Write-Host " CHANGE THE PASSWORD AFTER FIRST LOGIN!" -ForegroundColor Red
