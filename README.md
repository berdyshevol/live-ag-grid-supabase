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
- PostgreSQL database (or Supabase account)
- Supabase project setup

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

3. Set up environment variables:
```bash
cp .env.example .env.local
```

Fill in your database and Supabase credentials:
```
DATABASE_URL="postgresql://user:password@localhost:5432/mothership"
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

4. Set up the database:
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database  
npm run db:push
```

5. Run Supabase initialization scripts:
- Execute `supabase/init/01_schema.sql` in your Supabase SQL editor
- Execute `supabase/init/02_rls_policies.sql` in your Supabase SQL editor
- Enable Realtime for the `User` table in Supabase dashboard

6. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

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