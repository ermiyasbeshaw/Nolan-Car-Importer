# Nolan Car Importer Platform

A modern, production-ready vehicle import management and marketplace platform built for Ethiopian car importers.

## Features

- 🚗 **Vehicle Marketplace** - Browse, search, and filter imported vehicles
- 📊 **CRM System** - Lead management and sales pipeline
- 📦 **Inventory Management** - Track vehicles from auction to delivery
- 🎫 **Reservation System** - Customer reservations and order management
- 📥 **Import Requests** - Custom vehicle import request handling
- 👥 **Customer Dashboard** - Self-service portal for customers
- 🔧 **Admin Dashboard** - Complete administrative control
- 📈 **Analytics** - Business insights and reporting
- 📝 **Blog CMS** - Content management system
- 🤖 **AI Assistant** - Customer support automation

## Tech Stack

### Frontend
- Next.js 14+ (App Router)
- React 18+
- TypeScript
- TailwindCSS
- shadcn/ui
- React Hook Form + Zod
- TanStack Query
- Zustand
- Framer Motion

### Backend
- FastAPI
- Python 3.13+
- SQLAlchemy 2
- Alembic
- Pydantic
- JWT Authentication
- OAuth2

### Infrastructure
- PostgreSQL
- Redis
- Cloudinary
- Meilisearch

## Architecture

The project follows Clean Architecture principles:

```
┌─────────────────────────────────────┐
│     Presentation Layer (UI)         │
├─────────────────────────────────────┤
│     Application Layer (Services)    │
├─────────────────────────────────────┤
│     Domain Layer (Business Logic)   │
├─────────────────────────────────────┤
│     Infrastructure Layer (DB, API)  │
└─────────────────────────────────────┘
```

## Project Structure

```
nolan-importer/
├── frontend/                 # Next.js application
│   ├── app/                 # App router pages
│   ├── components/          # React components
│   ├── features/            # Feature modules
│   ├── hooks/               # Custom hooks
│   ├── services/            # API services
│   ├── store/               # State management
│   ├── types/               # TypeScript types
│   └── utils/               # Utility functions
│
├── backend/                 # FastAPI application
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Core configuration
│   │   ├── db/             # Database setup
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   ├── repositories/   # Data access layer
│   │   ├── auth/           # Authentication
│   │   ├── middleware/     # Middleware
│   │   └── utils/          # Utilities
│   ├── alembic/            # Database migrations
│   └── tests/              # Test suite
│
└── docs/                    # Documentation
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Python 3.13+
- PostgreSQL 14+
- Redis
- Docker (optional)

### Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

## Environment Variables

See `.env.example` files in both frontend and backend directories.

## Development

### Frontend Commands

```bash
npm run dev          # Development server
npm run build        # Production build
npm run lint         # Run ESLint
npm run type-check   # TypeScript check
npm test             # Run tests
```

### Backend Commands

```bash
uvicorn app.main:app --reload    # Development server
alembic revision --autogenerate  # Create migration
alembic upgrade head              # Apply migrations
pytest                            # Run tests
ruff check .                      # Lint code
black .                           # Format code
```

## Deployment

### Frontend (Vercel)

```bash
vercel --prod
```

### Backend (Docker)

```bash
docker build -t nolan-backend .
docker run -p 8000:8000 nolan-backend
```

## User Roles

- **Guest** - Public access
- **Customer** - Registered users
- **Sales Agent** - Sales team members
- **Inventory Manager** - Inventory control
- **Marketing Manager** - Marketing operations
- **Finance Officer** - Financial operations
- **Customer Support** - Support team
- **General Manager** - Management access
- **System Administrator** - Full system access

## Security

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcrypt
- CSRF protection
- XSS protection
- SQL injection prevention
- Rate limiting
- Input validation
- Secure headers

## License

Proprietary - All rights reserved

## Support

For support, email support@nolanimporter.com
