#!/usr/bin/env bash
# =============================================================================
# Nolan Car Importer Platform - Development Setup Script
# =============================================================================
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log()    { echo -e "${GREEN}[SETUP]${NC} $1"; }
warn()   { echo -e "${YELLOW}[WARN]${NC}  $1"; }
error()  { echo -e "${RED}[ERROR]${NC} $1"; exit 1; }

log "Starting Nolan Car Importer Platform setup..."

# ---- Backend ----
log "Setting up backend..."

if [ ! -d "backend/venv" ]; then
    python3 -m venv backend/venv
    log "Created Python virtual environment"
fi

source backend/venv/bin/activate

pip install --upgrade pip -q
pip install -r backend/requirements.txt -q
log "Installed Python dependencies"

if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    warn "Created backend/.env from example — update values before running"
fi

# ---- Frontend ----
log "Setting up frontend..."

cd frontend
npm install --legacy-peer-deps
log "Installed Node.js dependencies"

if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    warn "Created frontend/.env.local from example — update values before running"
fi
cd ..

# ---- Database (if Docker is available) ----
if command -v docker &> /dev/null; then
    log "Starting database services with Docker..."
    cd backend
    docker compose up -d db redis meilisearch
    sleep 5
    cd ..
    log "Database services started"
else
    warn "Docker not found — start PostgreSQL, Redis, and Meilisearch manually"
fi

# ---- Migrations ----
log "Running database migrations..."
source backend/venv/bin/activate
cd backend
alembic upgrade head
log "Migrations applied"

# ---- Seed data ----
log "Seeding database with initial data..."
python -m app.db.seed
log "Database seeded (admin@nolanimporter.com / Admin@123456)"
cd ..

log ""
log "============================================"
log " Setup complete!"
log "============================================"
log ""
log " Backend:  cd backend && uvicorn app.main:app --reload"
log " Frontend: cd frontend && npm run dev"
log ""
log " Admin:    http://localhost:3000/admin/dashboard"
log " API Docs: http://localhost:8000/docs"
log " API:      http://localhost:8000/api/v1"
log ""
log " Default admin credentials:"
log "   Email:    admin@nolanimporter.com"
log "   Password: Admin@123456"
log ""
warn " Change the admin password after first login!"
