# Project Description — Real Estate SaaS (Mothership)

## Overview
We are building a simplified SaaS platform for a real estate/property management company to replace Monday.com.  
The system will integrate with AppFolio, store synchronized data in a PostgreSQL (Supabase) database, and provide role-based real-time access to information.

## Goals
- Centralized dashboard for tenants, properties, and work orders.
- Real-time updates from the database to the frontend.
- Role-based row-level access control (RLS) using Supabase policies.
- Modular backend architecture (simplified Domain-Driven Design).
- Minimal but functional UI for adding, editing, and viewing records.

## Tech Stack
- **Frontend**: Next.js 14 (App Router) + TailwindCSS + shadcn/ui
- **Backend**: Next.js API Routes + TypeScript + Prisma ORM
- **Database**: Supabase PostgreSQL with RLS enabled
- **Auth**: Supabase Auth (email + Google SSO)
- **Real-time**: Supabase Realtime via `supabase.channel()`
- **Deployment**: Vercel (frontend) + Supabase cloud

## Core Features
1. **Authentication & Authorization**
   - Supabase Auth for login
   - Roles: `admin`, `manager`, `technician`
   - Row-Level Security for filtering database rows based on role

2. **Entities**
   - Tenants: name, contact, lease info, property_id
   - Properties: name, address, portfolio_id
   - Work Orders: description, status, assigned_technician_id, property_id

3. **Views**
   - **Tenants Page** — list, add, edit
   - **Properties Page** — list, add, edit
   - **Work Orders Page** — list, assign, update status

4. **Real-time updates**
   - Changes in DB instantly reflected on frontend
   - Uses Supabase real-time channels

5. **Integration**
   - Future: AppFolio API/Webhooks sync
   - Current: Manual data entry for testing

## Access Control
- **Admin** — can see all records
- **Manager** — can only see records from their portfolio
- **Technician** — can only see assigned work orders

## Deliverables
- Database schema (SQL + Prisma)
- Supabase RLS policies
- Next.js project structure with DDD-style modules
- Basic UI for each entity
- Real-time updates connected
