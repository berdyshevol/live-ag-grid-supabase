# Mothership - Real Estate SaaS Platform

A simplified SaaS platform for real estate/property management companies built with Next.js 14, Supabase, and AG Grid.

## Features

- **Multi-tenant Architecture**: Organization-based data isolation
- **Real-time Updates**: Live data synchronization using Supabase Realtime
- **Role-based Access**: Admin, Manager, and Member roles with appropriate permissions
- **Domain-Driven Design**: Clean architecture with separated concerns
- **AG Grid Integration**: Professional data grid with inline editing
- **Type Safety**: Full TypeScript implementation

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TailwindCSS, AG Grid
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL (Supabase)
- **Authentication**: Supabase Auth
- **Real-time**: Supabase Realtime
- **State Management**: React Query
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 18+ 
- Docker (for local Supabase)
- Supabase CLI

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd mothership
```

2. Install dependencies:
```bash
npm install
```

3. Install Supabase CLI (if not already installed):
```bash
# macOS
brew install supabase/tap/supabase

# Windows/Linux - see https://supabase.com/docs/guides/cli
```

4. Start local Supabase services:
```bash
supabase start
```

This will start all Supabase services locally in Docker containers:
- PostgreSQL database
- Supabase Studio (database admin UI)
- Auth service
- Realtime service
- Storage service

5. Set up environment variables:
```bash
cp .env.example .env.local
```

The `.env.local` file will be automatically populated with the correct local Supabase credentials. You can get these values by running:
```bash
supabase status
```

This will display your local Supabase configuration including:
- Database URL
- API URL  
- Anon key
- Service role key

6. Generate Prisma client and push schema:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to local database
export DATABASE_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres"
npm run db:push
```

7. Start the development server:
```bash
npm run dev
```

### Access Points

Once everything is running, you can access:

- **Application**: http://localhost:3000
- **Supabase Studio**: http://localhost:54323 (local database admin)
- **Supabase API**: http://localhost:54321

### Stopping Services

To stop all local Supabase services:
```bash
supabase stop
```

## Alternative Setup (Cloud Supabase)

If you prefer to use cloud Supabase instead of local:

1. Create a Supabase project at https://supabase.com
2. Get your project URL and anon key from Settings → API
3. Update `.env.local` with your cloud credentials:
```bash
DATABASE_URL="your-supabase-connection-string"
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```
4. Execute SQL files in `supabase/init/` via Supabase Studio
5. Enable Realtime for tables in Supabase Dashboard

## Project Structure

```
src/
├── modules/              # DDD modules
│   └── users/
│       ├── domain/       # Entities, repositories, services
│       ├── application/  # Use cases, commands, queries  
│       ├── infrastructure/ # Prisma repositories
│       └── ui/           # React components, hooks
├── shared/               # Cross-cutting concerns
│   ├── database/         # Prisma, Supabase clients
│   ├── realtime/         # Realtime subscriptions
│   └── utils/            # API helpers, auth
├── app/                  # Next.js App Router
│   ├── api/              # REST endpoints
│   └── [pages]/          # Page components
├── providers/            # React providers
└── components/           # Shared UI components
```

## Key Features

### Multi-tenancy
All data operations are filtered by `orgId` at the repository level to ensure data isolation between organizations.

### Real-time Updates
Uses Supabase Realtime with an invalidation strategy - when data changes, React Query cache is invalidated and refetched automatically.

### Security
- Row-level security policies in Supabase
- Repository-level orgId filtering
- JWT token-based authentication
- Input validation and sanitization

### Domain-Driven Design
- **Domain Layer**: Pure business logic and entities
- **Application Layer**: Use cases and orchestration
- **Infrastructure Layer**: External services and data access
- **UI Layer**: React components and user interactions

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production  
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## Contributing

1. Follow the existing DDD architecture patterns
2. Ensure all database operations include orgId filtering
3. Write TypeScript interfaces for all data structures
4. Test real-time functionality thoroughly
5. Maintain security best practices

## License

Private - Real Estate SaaS Platform