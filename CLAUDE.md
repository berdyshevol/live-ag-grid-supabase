# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a real estate SaaS platform (Mothership) designed to replace Monday.com for property management companies. The system integrates with AppFolio, uses PostgreSQL (Supabase) for data storage, and provides role-based real-time access to information.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TailwindCSS + shadcn/ui  
- **Backend**: Next.js API Routes + TypeScript + Prisma ORM
- **Database**: Supabase PostgreSQL with RLS (Row Level Security) 
- **Auth**: Supabase Auth (email + Google SSO)
- **Real-time**: Supabase Realtime via `supabase.channel()`
- **UI Grid**: AG Grid for data tables
- **State Management**: React Query for server state
- **Deployment**: Vercel (frontend) + Supabase cloud

## Architecture Pattern

The codebase follows a **Domain-Driven Design (DDD)** approach with clear separation of concerns:

```
/mothership
├── src/
│   ├── modules/              # DDD modules (users, properties, work-orders)
│   │   └── [module]/
│   │       ├── domain/       # Entities, repositories, services
│   │       ├── application/  # Use cases, commands, queries
│   │       ├── infrastructure/ # Prisma repositories, external APIs
│   │       └── ui/           # React components, hooks
│   ├── shared/               # Cross-cutting concerns
│   │   ├── database/         # Prisma, Supabase clients
│   │   ├── realtime/         # Realtime subscription utils
│   │   └── utils/            # API helpers, auth
│   ├── app/                  # Next.js App Router
│   │   ├── api/              # REST endpoints
│   │   └── [pages]/          # Page components
│   └── providers/            # React providers (Auth, Query)
```

## Core Entities

- **Users**: Multi-tenant with orgId, roles (admin/manager/member)
- **Properties**: Real estate properties with portfolio grouping
- **Tenants**: Property tenants with lease information  
- **Work Orders**: Maintenance requests assigned to technicians

## Security Model

- **Multi-tenancy**: All operations filtered by `orgId` at repository level
- **Row-Level Security**: Supabase RLS policies (Note: bypassed when using Prisma directly)
- **Role-based Access**: Admin (all), Manager (portfolio-scoped), Technician (assigned work orders)
- **Authentication**: JWT tokens from Supabase Auth passed via Authorization header

## Real-time Architecture

Uses **invalidation strategy** instead of manual cache patching:
1. Supabase Realtime subscribes to postgres_changes filtered by `orgId`
2. On any change, invalidates React Query cache with `queryKey: ["entityName"]`
3. React Query refetches data automatically, ensuring filters are applied correctly

Key realtime functions:
- `attachUsersRealtime()` in `/src/shared/realtime/usersRealtime.ts`
- Used by `useUsersRealtime()` hook in UI components

## Development Workflow

Since this is a planning/architecture repository with only documentation:

1. **Database First**: Define Prisma schema, then migrate
2. **Domain Layer**: Create entities, repositories, and use cases
3. **API Layer**: Implement Next.js route handlers using use cases
4. **UI Layer**: Build React components with React Query hooks
5. **Realtime**: Add Supabase subscriptions for live updates

## Key Patterns

- **Repository Pattern**: Abstract data access behind interfaces
- **Use Case Pattern**: Orchestrate domain operations and future integrations  
- **CQRS**: Separate commands (Create/Update/Delete) from queries (List/Get)
- **Optimistic Updates**: React Query mutations with rollback on error
- **Client-Side Rendering**: No SSR, uses REST APIs + React Query

## Security Requirements

- Always filter database queries by `orgId` in repository layer
- Include `orgId` in WHERE clauses for UPDATE/DELETE operations
- Validate user permissions in use cases before executing operations
- Never expose cross-tenant data through APIs
- Pass Supabase JWT tokens in Authorization header for API requests

## Future Integrations

The use case layer includes TODO comments for planned integrations:
- Domain events and event bus
- Email notifications  
- Audit logging
- Analytics tracking
- External webhooks
- AppFolio API synchronization