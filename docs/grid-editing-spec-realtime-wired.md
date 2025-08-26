
# Grid Editing Spec — AG Grid + React Query + Supabase Realtime (DDD)  
**Project root:** `/mothership` • **Render:** CSR • **Transport:** REST (Next Route Handlers) • **Realtime:** Supabase (`postgres_changes`)  
This is a Cursor/Clause-ready prompt aligned to your folder structure. It includes **exact file paths** and **where `attachUsersRealtime` is used**.

> Rendering strategy: **CSR** (no SSR/Server Actions).  
> Transport: **REST** (Next.js API routes) + **React Query**.  
> Realtime: **Supabase Realtime** (`postgres_changes`) patching the React Query cache.

---

## 0) Relevant Project Structure

```
/mothership
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── supabase/
│   ├── init/
│   │   ├── 01_schema.sql
│   │   ├── 02_rls_policies.sql
│   │   └── 03_functions.sql
│   └── seed.sql
├── src/
│   ├── shared/                        ← 🆕 Multi-tenant base classes
│   │   ├── domain/
│   │   │   ├── BaseEntity.ts          ← 🆕 Base interface with orgId
│   │   │   └── BaseRepository.ts      ← 🆕 Abstract repository with orgId scoping
│   │   ├── examples/
│   │   │   └── ProjectExample.ts      ← 🆕 Template for new modules
│   │   ├── database/
│   │   │   ├── prisma.ts
│   │   │   └── supabase.ts
│   │   ├── realtime/
│   │   │   └── usersRealtime.ts       ← defines attachUsersRealtime
│   │   └── utils/
│   │       ├── api.ts
│   │       └── auth.ts   
│   ├── modules/
│   │   ├── users/                     ← 🔄 Updated to use BaseRepository
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   └── User.ts        ← extends BaseEntity
│   │   │   │   ├── repositories/
│   │   │   │   │   └── UserRepository.ts ← extends BaseRepository
│   │   │   │   └── services/
│   │   │   │       └── UserPolicy.ts
│   │   │   ├── application/
│   │   │   │   ├── commands/
│   │   │   │   │   ├── CreateUser.ts  ← uses OperationContext
│   │   │   │   │   ├── UpdateUser.ts  ← uses OperationContext
│   │   │   │   │   └── DeleteUser.ts  ← uses OperationContext
│   │   │   │   ├── queries/
│   │   │   │   │   └── ListUsers.ts   ← uses OperationContext
│   │   │   │   └── use-cases/
│   │   │   │       ├── CreateUserUseCase.ts  ← uses OperationContext
│   │   │   │       ├── UpdateUserUseCase.ts  ← uses OperationContext
│   │   │   │       ├── DeleteUserUseCase.ts  ← uses OperationContext
│   │   │   │       └── ListUsersUseCase.ts   ← 🆕 uses OperationContext
│   │   │   ├── infrastructure/
│   │   │   │   └── repositories/
│   │   │   │       └── PrismaUserRepository.ts ← extends BaseRepository
│   │   │   └── ui/
│   │   │       ├── components/
│   │   │       │   └── UsersGrid.tsx
│   │   │       └── hooks/
│   │   │           ├── useUsers.ts
│   │   │           └── useUsersRealtime.ts   ← uses attachUsersRealtime
│   ├── app/
│   │   ├── api/
│   │   │   └── users/
│   │   │       ├── route.ts           ← GET, POST (uses OperationContext)
│   │   │       └── [id]/route.ts      ← PUT, DELETE (uses OperationContext)
│   │   └── users/page.tsx             ← mounts UsersGrid
│   └── providers/
│       └── QueryProvider.tsx
└── docs/
```

> **🎯 Multi-Tenant Architecture**: All domain entities extend `BaseEntity` (includes `orgId`), all repositories extend `BaseRepository` (automatic orgId scoping), and all operations use `OperationContext` for consistent security.

---

## 1) Database & RLS

### 1.0 Database Design — [dbdiagram.io](https://dbdiagram.io) (Source of Truth)

> **⚠️ IMPORTANT**: All database schema changes start here. This is the single source of truth for your database design.

**Workflow:**
1. **Design** → Update schema in dbdiagram.io (visual design)
2. **Export** → Copy generated Prisma code from dbdiagram.io
3. **Update** → Paste into `prisma/schema.prisma`
4. **Migrate** → Run `npx prisma migrate dev`

**dbdiagram.io Schema:**
```sql
// Copy this to dbdiagram.io for visual design
Table users {
  id varchar [pk, default: `uuid()`]
  orgId varchar [not null]
  email varchar [unique, not null]
  fullName varchar [not null]
  role user_role [not null, default: 'member']
  isActive boolean [default: true]
  updatedAt timestamp [default: `now()`]
  createdAt timestamp [default: `now()`]
  
  indexes {
    orgId
  }
}

Enum user_role {
  admin
  manager
  member
}
```

> **Benefits**: Visual relationships, team collaboration, consistent naming, stakeholder communication

### 1.1 Generated Prisma Schema — `/mothership/prisma/schema.prisma`
```prisma
// Generated from dbdiagram.io - Update source diagram, not this file directly
model User {
  id         String   @id @default(uuid())
  orgId      String
  email      String   @unique
  fullName   String
  role       Role
  isActive   Boolean  @default(true)
  updatedAt  DateTime @updatedAt
  createdAt  DateTime @default(now())

  @@index([orgId])
}

enum Role {
  admin
  manager
  member
}
```

> Run migrations after adjusting schema.

### 1.2 Supabase RLS — `/mothership/supabase/init/02_rls_policies.sql`
```sql
alter table public."User" enable row level security;

-- ⚠️  NOTE: These RLS policies only work when using Supabase's PostgREST API
-- Since we use Prisma directly, we must enforce orgId filtering in our repository layer

create policy "user_select_by_org"
on public."User" for select
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_insert_by_org"
on public."User" for insert
with check ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_update_by_org"
on public."User" for update
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_delete_by_org"
on public."User" for delete
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );
```
> Enable Supabase Realtime for table `User`.

---

## 1.3) Multi-Tenant Base Architecture

### 1.3.1 BaseEntity — `/mothership/src/shared/domain/BaseEntity.ts`
```ts
/**
 * Base interface for all domain entities that require organization scoping.
 * Every business entity in a multi-tenant SaaS should extend this.
 */
export interface BaseEntity {
  id: string;
  orgId: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

export type BaseCreateInput<T> = Omit<T, "id" | "createdAt" | "updatedAt" | "orgId">;
export type BaseUpdateInput<T> = Partial<T> & { id: string };

/**
 * Context object passed to all repository operations
 */
export interface OperationContext {
  orgId: string;
  userId?: string; // For audit trails
}

export interface ListParams {
  q?: string;        // Search query
  limit?: number;    // Page size (default: 50)
  offset?: number;   // Skip records (default: 0)
  sortBy?: string;   // Sort field
  sortOrder?: 'asc' | 'desc';
}
```

### 1.3.2 BaseRepository — `/mothership/src/shared/domain/BaseRepository.ts`
```ts
/**
 * Abstract base repository that enforces organization-level data isolation.
 * All domain repositories should extend this to ensure consistent multi-tenant behavior.
 * 
 * Benefits:
 * - Automatic orgId scoping in all queries
 * - Consistent error handling
 * - Standardized CRUD operations
 * - Security by default (prevents cross-org data access)
 */
export abstract class BaseRepository<T extends BaseEntity> {
  
  /**
   * Ensures all WHERE clauses include orgId for tenant isolation.
   * This is the core security mechanism for multi-tenant data access.
   */
  protected ensureOrgScope(where: any, orgId: string): any {
    return {
      ...where,
      orgId, // 🔒 Always filter by organization
    };
  }

  /**
   * Validates that the operation context contains required orgId.
   */
  protected validateContext(ctx: OperationContext): void {
    if (!ctx.orgId) {
      throw new Error("Operation context must include orgId for multi-tenant security");
    }
  }

  // Abstract methods that must be implemented by concrete repositories
  abstract list(ctx: OperationContext, params: ListParams): Promise<T[]>;
  abstract create(ctx: OperationContext, input: BaseCreateInput<T>): Promise<T>;
  abstract update(ctx: OperationContext, input: BaseUpdateInput<T>): Promise<T>;
  abstract delete(ctx: OperationContext, id: string): Promise<void>;
  abstract findById(ctx: OperationContext, id: string): Promise<T | null>;
}
```

> **🔒 Security by Default**: Every repository operation automatically includes `orgId` filtering, making cross-org data access impossible.

### 1.3.3 Scaling to 50+ Modules

**Consistent Pattern Across All Modules:**
1. **Domain Entity** → extends `BaseEntity`
2. **Repository Interface** → extends `BaseRepository<T>`
3. **Repository Implementation** → extends `BaseRepository<T>`, uses `ensureOrgScope()`
4. **Commands/Queries** → use `OperationContext`
5. **Use Cases** → use `OperationContext`
6. **API Routes** → create `OperationContext` from auth

**Example for New Module:**
```ts
// 1. Entity
export interface Project extends BaseEntity {
  name: string;
  status: "active" | "completed";
}

// 2. Repository
export class PrismaProjectRepository extends BaseRepository<Project> {
  async list(ctx: OperationContext, params: ListParams): Promise<Project[]> {
    this.validateContext(ctx);
    const where = this.ensureOrgScope({ /* filters */ }, ctx.orgId);
    return prisma.project.findMany({ where, /* ... */ });
  }
}

// 3. Use Case
export class CreateProjectUseCase {
  static async execute(ctx: OperationContext, input: CreateProjectInput) {
    const repo = new PrismaProjectRepository();
    return repo.create(ctx, input); // orgId automatically added
  }
}
```

---

## 2) Domain Layer

### 2.1. `/mothership/src/modules/users/domain/entities/User.ts`
```ts
import type { BaseEntity, BaseCreateInput, BaseUpdateInput } from "@/shared/domain/BaseEntity";

export type Role = "admin" | "manager" | "member";

export interface User extends BaseEntity {
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
}

// Input types using base types for consistency
export type CreateUserInput = BaseCreateInput<User>;
export type UpdateUserInput = BaseUpdateInput<User>;
```

> **🎯 Multi-Tenant Entity**: User extends `BaseEntity` to automatically inherit `id`, `orgId`, `createdAt`, and `updatedAt` fields.

### 2.2 Repository Interface — `/mothership/src/modules/users/domain/repositories/UserRepository.ts`
```ts
import type { BaseRepository } from "@/shared/domain/BaseRepository";
import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import type { User, CreateUserInput, UpdateUserInput } from "../entities/User";

export interface UserRepository extends BaseRepository<User> {
  // Inherit base CRUD operations from BaseRepository
  
  // Domain-specific methods can be added here
  findByEmail(ctx: OperationContext, email: string): Promise<User | null>;
  findActiveUsers(ctx: OperationContext, params: ListParams): Promise<User[]>;
}
```

> **🎯 Multi-Tenant Repository**: Extends `BaseRepository<User>` to inherit standard CRUD operations with automatic `orgId` scoping.

###  2.3 Policy (basic invariants) — `/mothership/src/modules/users/domain/services/UserPolicy.ts`
```ts
import type { User } from "../entities/User";

export function ensureUserValid(u: Partial<User>) {
  if (u.email && !u.email.includes("@")) {
    throw new Error("Invalid email format");
  }
  if (u.role && !["admin", "manager", "member"].includes(u.role)) {
    throw new Error("Invalid role");
  }
  if (u.fullName && u.fullName.trim().length < 2) {
    throw new Error("Full name must be at least 2 characters");
  }
}
```

---

## 3) Application Layer

###  3.1 Queries — `/mothership/src/modules/users/application/queries/ListUsers.ts`
```ts
import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class ListUsers {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, params: ListParams) {
    return this.repo.list(ctx, params);
  }
}
```

### 3.2 Commands — `/mothership/src/modules/users/application/commands/CreateUser.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import type { CreateUserInput } from "../../domain/entities/User";
import { ensureUserValid } from "../../domain/services/UserPolicy";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class CreateUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, input: CreateUserInput) {
    ensureUserValid(input);
    return this.repo.create(ctx, input);
  }
}
```

### 3.3 Commands —  `/mothership/src/modules/users/application/commands/UpdateUser.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import type { UpdateUserInput } from "../../domain/entities/User";
import { ensureUserValid } from "../../domain/services/UserPolicy";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class UpdateUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, input: UpdateUserInput) {
    ensureUserValid(input);
    return this.repo.update(ctx, input);
  }
}
```

### 3.4 Commands —  `/mothership/src/modules/users/application/commands/DeleteUser.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class DeleteUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, userId: string): Promise<void> {
    // Domain validation could go here in the future
    // e.g., ensureUserCanBeDeleted(userId)
    
    await this.repo.delete(ctx, userId);
  }
}
```

### 3.5 Use Cases — `/mothership/src/modules/users/application/use-cases/CreateUserUseCase.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import { CreateUser } from "../commands/CreateUser";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";
import type { CreateUserInput } from "../../domain/entities/User";

export class CreateUserUseCase {
  static async execute(ctx: OperationContext, input: CreateUserInput) {
    const repo = new PrismaUserRepository();
    
    // Execute the core domain operation
    const createCommand = new CreateUser(repo);
    const user = await createCommand.exec(ctx, input);
    
    // TODO: Future orchestration will include:
    // - Domain events: await this.eventBus.publish(new UserCreatedEvent(user))
    // - Welcome emails: await this.emailService.sendWelcomeEmail(user)
    // - Audit logging: await this.auditService.log('USER_CREATED', { userId: user.id, userId: ctx.userId })
    // - Team notifications: await this.notificationService.notifyTeam(user)
    // - Analytics tracking: await this.analytics.track('user_created', user)
    // - Integration webhooks: await this.webhookService.trigger('user.created', user)
    
    return user;
  }
}
```

### 3.6 Use Cases — `/mothership/src/modules/users/application/use-cases/UpdateUserUseCase.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import { UpdateUser } from "../commands/UpdateUser";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";
import type { UpdateUserInput } from "../../domain/entities/User";

export class UpdateUserUseCase {
  static async execute(ctx: OperationContext, input: UpdateUserInput) {
    const repo = new PrismaUserRepository();
    
    // Execute the core domain operation
    const updateCommand = new UpdateUser(repo);
    const user = await updateCommand.exec(ctx, input);
    
    // TODO: Future orchestration will include:
    // - Domain events: await this.eventBus.publish(new UserUpdatedEvent(user, changes))
    // - Role change notifications: if (input.role) await this.emailService.sendRoleChangeEmail(user)
    // - Audit logging: await this.auditService.log('USER_UPDATED', { userId: user.id, changes })
    // - Cache invalidation: await this.cacheService.invalidateUserCache(user.id)
    // - Permission sync: if (input.role) await this.permissionService.syncUserPermissions(user)
    
    return user;
  }
}
```

### 3.7 Use Cases — `/mothership/src/modules/users/application/use-cases/DeleteUserUseCase.ts`
```ts
import type { OperationContext } from "@/shared/domain/BaseEntity";
import { DeleteUser } from "../commands/DeleteUser";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";

export class DeleteUserUseCase {
  static async execute(ctx: OperationContext, userId: string): Promise<void> {
    const repo = new PrismaUserRepository();
    
    // Execute the core domain operation
    const deleteCommand = new DeleteUser(repo);
    await deleteCommand.exec(ctx, userId);
    
    // TODO: Future orchestration will include:
    // - Business rules: Check if user can be deleted (has active projects, etc.)
    // - Soft delete: Mark as deleted instead of hard delete
    // - Data cleanup: await this.cleanupService.removeUserData(userId)
    // - Domain events: await this.eventBus.publish(new UserDeletedEvent(userId))
    // - Audit logging: await this.auditService.log('USER_DELETED', { userId, deletedBy: ctx.userId })
    // - Team notifications: await this.notificationService.notifyTeamMemberLeft(userId)
    // - License management: await this.licenseService.releaseLicense(userId)
  }
}
```

### 3.8 Use Cases — `/mothership/src/modules/users/application/use-cases/ListUsersUseCase.ts`
```ts
import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import { ListUsers } from "../queries/ListUsers";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";

export class ListUsersUseCase {
  static async execute(ctx: OperationContext, params: ListParams) {
    const repo = new PrismaUserRepository();
    
    // Execute the core domain operation
    const listQuery = new ListUsers(repo);
    const users = await listQuery.exec(ctx, params);
    
    // TODO: Future orchestration could include:
    // - Analytics tracking: await this.analytics.track('users_listed', { orgId: ctx.orgId, count: users.length })
    // - Access logging: await this.auditService.log('USERS_ACCESSED', { userId: ctx.userId })
    // - Usage metrics: await this.metricsService.recordQuery('users', params)
    
    return users;
  }
}
```

---

## 4) Authentication Layer (Supabase Auth)

### 4.1 User Profile Table — /mothership/supabase/init/01_schema.sql (Add to existing schema)

```ts
-- User profiles to store orgId and role
create table public.user_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  org_id uuid not null,
  role text not null default 'member',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(user_id)
);

-- RLS for user_profiles
alter table public.user_profiles enable row level security;

create policy "users_can_view_own_profile"
on public.user_profiles for select
using (auth.uid() = user_id);

create policy "users_can_update_own_profile"
on public.user_profiles for update
using (auth.uid() = user_id);

-- Function to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $
begin
  insert into public.user_profiles (user_id, org_id, role)
  values (
    new.id, 
    coalesce(new.raw_user_meta_data->>'org_id', '00000000-0000-0000-0000-000000000000')::uuid,
    coalesce(new.raw_user_meta_data->>'role', 'member')
  );
  return new;
end;
$ language plpgsql security definer;

-- Trigger to create profile on user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

### 4.2 Server-Side Auth Context — /mothership/src/shared/utils/auth.ts
```ts
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';

export interface AuthContext {
  orgId: string;
  userId: string;
  email: string;
  role?: string;
}

export async function getAuthContext(): Promise<AuthContext> {
  const supabase = createRouteHandlerClient({ cookies });
  
  const { data: { session }, error } = await supabase.auth.getSession();
  
  if (error || !session?.user) {
    throw new Error('Unauthorized: Please log in');
  }

  // Option A: Get orgId from JWT metadata (set during signup/login)
  let orgId = session.user.user_metadata?.org_id || session.user.app_metadata?.org_id;
  let role = session.user.user_metadata?.role;
  
  if (!orgId) {
    // Option B: Query user profile table for orgId
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('org_id, role')
      .eq('user_id', session.user.id)
      .single();
    
    if (profileError || !profile?.org_id) {
      throw new Error('User not associated with any organization');
    }
    
    orgId = profile.org_id;
    role = profile.role;
  }

  return {
    orgId,
    userId: session.user.id,
    email: session.user.email!,
    role,
  };
}
```

### 4.3 Client-Side Supabase Setup — /mothership/src/shared/database/supabase.ts
```ts
"use client";
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const supabase = createClientComponentClient();

// Helper to get current user context on client
export async function getCurrentUserContext() {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session?.user) {
    throw new Error('Not authenticated');
  }

  // Get orgId from user metadata or profile
  let orgId = session.user.user_metadata?.org_id || session.user.app_metadata?.org_id;
  let role = session.user.user_metadata?.role;
  
  if (!orgId) {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('org_id, role')
      .eq('user_id', session.user.id)
      .single();
    
    orgId = profile?.org_id;
    role = profile?.role;
  }

  return {
    orgId,
    userId: session.user.id,
    email: session.user.email!,
    role,
  };
}
```

### 4.4 Auth Provider Component — /mothership/src/providers/AuthProvider.tsx

```ts
"use client";
import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/shared/database/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  orgId: string | null;
  role: string | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  orgId: null,
  role: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setOrgId(session?.user?.user_metadata?.org_id ?? null);
      setRole(session?.user?.user_metadata?.role ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setOrgId(session?.user?.user_metadata?.org_id ?? null);
        setRole(session?.user?.user_metadata?.role ?? null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, session, loading, orgId, role }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
```

### 4.5 Example Login/Signup Components — /mothership/src/components/auth/
/mothership/src/components/auth/LoginForm.tsx

```ts
"use client";
import { useState } from 'react';
import { supabase } from '@/shared/database/supabase';

export function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Signing in...' : 'Sign In'}
      </button>
    </form>
  );
}
```

`/mothership/src/components/auth/SignupForm.tsx`

```ts
"use client";
import { useState } from 'react';
import { supabase } from '@/shared/database/supabase';

export function SignupForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [orgId, setOrgId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          org_id: orgId,
          role: 'member',
        },
      },
    });

    if (error) {
      alert(error.message);
    } else {
      alert('Check your email for confirmation!');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSignup} className="space-y-4">
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="orgId">Organization ID</label>
        <input
          id="orgId"
          type="text"
          value={orgId}
          onChange={(e) => setOrgId(e.target.value)}
          placeholder="00000000-0000-0000-0000-000000000000"
          required
        />
      </div>
      <button type="submit" disabled={loading}>
        {loading ? 'Signing up...' : 'Sign Up'}
      </button>
    </form>
  );
}
```
---

## 5) Infrastructure Layer

> **Note**: This section consolidates Supabase client setup into a single file `/shared/database/supabase.ts` using `createClientComponentClient` for better Next.js integration with automatic cookie handling.

### 5.1 Prisma Client — `/mothership/src/shared/database/prisma.ts`
```ts
import { PrismaClient } from "@prisma/client";

declare global { 
  var prisma: PrismaClient | undefined; 
}

export const prisma = global.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
```

### 5.2 Shared API Utils — `/mothership/src/shared/utils/api.ts`
```ts
export function handleApiError(error: unknown) {
  console.error("API Error:", error);
  
  if (error instanceof Error) {
    return new Response(
      JSON.stringify({ error: error.message }), 
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }
  
  return new Response(
    JSON.stringify({ error: "Internal server error" }), 
    { status: 500, headers: { "Content-Type": "application/json" } }
  );
}
```

### 5.3 Repository Implementation — `/mothership/src/modules/users/infrastructure/repositories/PrismaUserRepository.ts`
```ts
import { prisma } from "@/shared/database/prisma";
import { BaseRepository } from "@/shared/domain/BaseRepository";
import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import type { User, CreateUserInput, UpdateUserInput } from "../../domain/entities/User";

function mapPrismaToUser(prismaUser: any): User {
  return {
    id: prismaUser.id,
    orgId: prismaUser.orgId,
    email: prismaUser.email,
    fullName: prismaUser.fullName,
    role: prismaUser.role,
    isActive: prismaUser.isActive,
    updatedAt: prismaUser.updatedAt.toISOString(),
    createdAt: prismaUser.createdAt.toISOString(),
  };
}

export class PrismaUserRepository extends BaseRepository<User> implements UserRepository {
  
  // Override base method to implement user-specific search logic
  protected createSearchConditions(q: string): any {
    return q ? {
      OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } }
      ]
    } : {};
  }

  // Implement required base repository methods
  async list(ctx: OperationContext, params: ListParams): Promise<User[]> {
    this.validateContext(ctx);
    const normalizedParams = this.normalizeListParams(params);
    
    const where = this.ensureOrgScope(
      this.createSearchConditions(normalizedParams.q),
      ctx.orgId
    );
    
    const rows = await prisma.user.findMany({
      where,
      take: normalizedParams.limit,
      skip: normalizedParams.offset,
      orderBy: { [normalizedParams.sortBy]: normalizedParams.sortOrder },
    });
    
    return rows.map(mapPrismaToUser);
  }

  async create(ctx: OperationContext, input: CreateUserInput): Promise<User> {
    this.validateContext(ctx);
    
    const row = await prisma.user.create({ 
      data: { ...input, orgId: ctx.orgId }
    });
    
    return mapPrismaToUser(row);
  }

  async update(ctx: OperationContext, input: UpdateUserInput): Promise<User> {
    this.validateContext(ctx);
    const { id, ...updateData } = input;
    
    // 🔒 SECURITY: Base repository ensures orgId is included
    const row = await prisma.user.update({
      where: this.ensureOrgScope({ id }, ctx.orgId),
      data: updateData,
    });
    
    return mapPrismaToUser(row);
  }

  async delete(ctx: OperationContext, id: string): Promise<void> {
    this.validateContext(ctx);
    
    // 🔒 SECURITY: Base repository ensures orgId is included
    await prisma.user.delete({ 
      where: this.ensureOrgScope({ id }, ctx.orgId)
    });
  }

  async findById(ctx: OperationContext, id: string): Promise<User | null> {
    this.validateContext(ctx);
    
    const row = await prisma.user.findFirst({
      where: this.ensureOrgScope({ id }, ctx.orgId)
    });
    
    return row ? mapPrismaToUser(row) : null;
  }

  // Domain-specific methods
  async findByEmail(ctx: OperationContext, email: string): Promise<User | null> {
    this.validateContext(ctx);
    
    const row = await prisma.user.findFirst({
      where: this.ensureOrgScope({ email }, ctx.orgId)
    });
    
    return row ? mapPrismaToUser(row) : null;
  }

  async findActiveUsers(ctx: OperationContext, params: ListParams): Promise<User[]> {
    this.validateContext(ctx);
    const normalizedParams = this.normalizeListParams(params);
    
    const where = this.ensureOrgScope({
      isActive: true,
      ...this.createSearchConditions(normalizedParams.q)
    }, ctx.orgId);
    
    const rows = await prisma.user.findMany({
      where,
      take: normalizedParams.limit,
      skip: normalizedParams.offset,
      orderBy: { [normalizedParams.sortBy]: normalizedParams.sortOrder },
    });
    
    return rows.map(mapPrismaToUser);
  }
}
```

---

## 6) Interface Layer (Next.js API Routes)

### 6.1 List/Create — `/mothership/src/app/api/users/route.ts` (GET, POST)
```ts
import { NextResponse } from "next/server";
import { ListUsersUseCase } from "@/modules/users/application/use-cases/ListUsersUseCase";
import { CreateUserUseCase } from "@/modules/users/application/use-cases/CreateUserUseCase";
import { handleApiError } from "@/shared/utils/api";
import { getAuthContext } from "@/shared/utils/auth";

export async function GET(req: Request) {
  try {
    const { orgId } = await getAuthContext();
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const limit = Number(url.searchParams.get("limit") ?? 50);
    const offset = Number(url.searchParams.get("offset") ?? 0);

    const users = await ListUsersUseCase.execute({ orgId }, { q, limit, offset });
    
    return NextResponse.json(users);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  try {
    const { orgId } = await getAuthContext();
    const body = await req.json();

    const user = await CreateUserUseCase.execute({ orgId }, body);
    
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}
```

### 6.2 Update/Delete — `/mothership/src/app/api/users/[id]/route.ts` (PUT, DELETE)
```ts
import { NextResponse } from "next/server";
import { UpdateUserUseCase } from "@/modules/users/application/use-cases/UpdateUserUseCase";
import { DeleteUserUseCase } from "@/modules/users/application/use-cases/DeleteUserUseCase";
import { handleApiError } from "@/shared/utils/api";
import { getAuthContext } from "@/shared/utils/auth";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const { orgId } = await getAuthContext();
    const body = await req.json();

    const user = await UpdateUserUseCase.execute({ orgId }, { ...body, id: params.id });
    
    return NextResponse.json(user);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const { orgId } = await getAuthContext();

    await DeleteUserUseCase.execute({ orgId }, params.id);
    
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
```

---

## 7) Realtime Integration (Shared Layer)

### 7.1 Client util — `/mothership/src/shared/realtime/usersRealtime.ts` — **defines `attachUsersRealtime`**
```ts
"use client";

import { supabase } from "@/shared/database/supabase";
import type { QueryClient } from "@tanstack/react-query";

/**
 * Subscribes to Supabase realtime changes for the `User` table filtered by orgId.
 * Uses INVALIDATION strategy instead of manual cache patching for reliability.
 */
export function attachUsersRealtime(
  qc: QueryClient,
  orgId: string,
  params: { q?: string } = {}
) {
  const channel = supabase
    .channel(`users-rt-${orgId}`)
    .on(
      "postgres_changes",
      { 
        event: "*", 
        schema: "public", 
        table: "User", 
        filter: `orgId=eq.${orgId}` 
      },
      () => {
        // ✅ SAFER: Invalidate instead of manual cache patching
        // This ensures filters are correctly applied and prevents stale data
        qc.invalidateQueries({ queryKey: ["users"] });
      }
    )
    .subscribe();

  return () => supabase.removeChannel(channel);
}
```

### 7.2 Realtime Hook — `/mothership/src/modules/users/ui/hooks/useUsersRealtime.ts` — **uses `attachUsersRealtime`** (UI Layer)
```ts
"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { attachUsersRealtime } from "@/shared/realtime/usersRealtime";

/**
 * Hook to attach/detach realtime subscription for Users.
 * Include inside pages/components that display users data.
 */
export function useUsersRealtime(orgId: string, params: { q?: string } = {}) {
  const qc = useQueryClient();

  useEffect(() => {
    if (!orgId) return;
    
    const detach = attachUsersRealtime(qc, orgId, params);
    return () => detach();
  }, [qc, orgId, params.q]);
}
```

---

## 8) React Query Hooks (CRUD) (UI Layer - CSR)

### 8.1 Provider — `/mothership/src/providers/QueryProvider.tsx`
```tsx
"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [qc] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 2,
      },
    },
  }));
  
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}
```

### 8.2 User Hooks - `/mothership/src/modules/users/ui/hooks/useUsers.ts`
```ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/shared/database/supabase";
import type { User } from "../../domain/entities/User";

async function apiCall<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // ✅ FIXED: Get Supabase session token
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(endpoint, {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${session.access_token}`, // ✅ Standard auth header
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }

  return response.json();
}

export function useUsers(params: { q?: string; refetchIntervalMs?: number } = {}) {
  const { q, refetchIntervalMs } = params;
  return useQuery({
    queryKey: ["users", { q }],
    queryFn: async () => {
      const searchParams = new URLSearchParams({ ...(q ? { q } : {}) });
      if (q) searchParams.set("q", q);
      return apiCall<User[]>(`/api/users?${searchParams.toString()}`);
    },
    staleTime: 30_000,
    refetchInterval: refetchIntervalMs ?? false,
    refetchIntervalInBackground: false,
  });
}

export function useCreateUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: any) => apiCall<User>("/api/users", {
      method: "POST",
      body: JSON.stringify(input),
    }),
    onSuccess: () => {
      // ✅ FIXED: Broader invalidation to catch all user queries
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}

export function useUpdateUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: any) => apiCall<User>(`/api/users/${patch.id}`, {
      method: "PUT",
      body: JSON.stringify(patch),
    }),
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: ["users", { q: params.q }] });
      const prev = qc.getQueryData<User[]>(["users", { q: params.q }]);
      
      // Optimistic update
      qc.setQueryData<User[]>(["users", { q: params.q }],
        (old) => old?.map((u) => 
          u.id === patch.id ? { ...u, ...patch, _optimistic: true } : u
        ) ?? []
      );
      
      return { prev };
    },
    onError: (_error, _patch, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.prev) {
        qc.setQueryData(["users", { q: params.q }], context.prev);
      }
    },
    onSettled: () => {
      // Always refetch after error or success to ensure cache is up to date
      // ✅ FIXED: Broader invalidation to catch all user queries
      qc.invalidateQueries({ queryKey: ["users"] });
    },
    retry: 2,
  });
}

export function useDeleteUser(params: { q?: string }) {
  const qc = useQueryClient();
  return useMutation({
   mutationFn: (id: string) => apiCall<{ ok: boolean }>(`/api/users/${id}`, {
     method: "DELETE",
   }),
   onMutate: async (id) => {
     // Cancel any outgoing refetches (so they don't overwrite our optimistic update)
     await qc.cancelQueries({ queryKey: ["users", { q: params.q }] });
     
     // Snapshot the previous value
     const prev = qc.getQueryData<User[]>(["users", { q: params.q }]);
     
     // Optimistically remove the user from the cache
     qc.setQueryData<User[]>(["users", { q: params.q }],
       (old) => old?.filter((u) => u.id !== id) ?? []
     );
     
     // Return a context object with the snapshotted value
     return { prev, deletedId: id };
   },
   onError: (_error, _id, context) => {
     // If the mutation fails, use the context returned from onMutate to roll back
     if (context?.prev) {
       qc.setQueryData(["users", { q: params.q }], context.prev);
     }
   },
   onSettled: () => {
     // Always refetch after error or success to ensure cache is up to date
     // ✅ FIXED: Broader invalidation to catch all user queries
     qc.invalidateQueries({ queryKey: ["users"] });
   },
   retry: 2,
 });
}
```

---

## 9) AG Grid Component + Realtime + Polling (UI Layer) - `/mothership/src/modules/users/ui/components/UsersGrid.tsx`

## Version with Realtime:
```tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { ColDef, GetRowIdParams } from "ag-grid-community";
import type { User } from "../../domain/entities/User";
import { useUsers, useUpdateUser, useDeleteUser, useCreateUser } from "../hooks/useUsers";
import { useUsersRealtime } from "../hooks/useUsersRealtime";

const AgGrid = dynamic(() => import("ag-grid-react").then(m => m.AgGridReact<User>), { ssr: false });

export default function UsersGrid({ orgId }: { orgId: string }) {
  const params = { q: "" };

  // Primary data + optional slow polling fallback
  const { data = [], isLoading, refetch } = useUsers({ ...params });

  // Realtime subscription patches the same cache key
  useUsersRealtime(orgId, params);

  const upd = useUpdateUser(params);
  const del = useDeleteUser(params);
  const crt = useCreateUser(params);

  const columnDefs = useMemo<ColDef<User>[]>(() => ([
    { field: "id", editable: false, minWidth: 240 },
    { field: "fullName", headerName: "Name", editable: true },
    { field: "email", editable: true },
    { field: "role", editable: true },
    { field: "isActive", editable: true },
  ]), []);

  if (isLoading) return <div style={{ height: 520 }}>Loading…</div>;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button onClick={() => crt.mutate({ fullName: "New User", email: "new@ex.com", role: "member", isActive: true, orgId })}>
          Add
        </button>
        <button onClick={() => refetch()}>Refresh</button>
        {/* selection + delete -> del.mutate(selectedId) */}
      </div>

      <div className="ag-theme-quartz" style={{ height: 520, width: "100%" }}>
        <AgGrid
          rowData={data}
          columnDefs={columnDefs}
          defaultColDef={{ editable: true, sortable: true, filter: true }}
          animateRows
          getRowId={(params: GetRowIdParams<User>) => params.data.id}
          onCellValueChanged={(e:any) => {
            const field = e.colDef.field!;
            const patch = { id: e.data.id, [field]: e.newValue };
            upd.mutate(patch);
          }}
        />
      </div>
    </div>
  );
}
```

### Version with slow polling
```tsx
"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import type { ColDef, GetRowIdParams } from "ag-grid-community";
import type { User } from "../../domain/entities/User";
import { useUsers, useUpdateUser, useDeleteUser, useCreateUser } from "../hooks/useUsers";

const AgGrid = dynamic(() => import("ag-grid-react").then(m => m.AgGridReact<User>), { ssr: false });

export default function UsersGrid({ orgId }: { orgId: string }) {
  const params = { q: "" };

  // Primary data + optional slow polling fallback
  const { data = [], isLoading, refetch } = useUsers({ ...params, refetchIntervalMs: 600_000 });

  const upd = useUpdateUser(params);
  const del = useDeleteUser(params);
  const crt = useCreateUser(params);

  const columnDefs = useMemo<ColDef<User>[]>(() => ([
    { field: "id", editable: false, minWidth: 240 },
    { field: "fullName", headerName: "Name", editable: true },
    { field: "email", editable: true },
    { field: "role", editable: true },
    { field: "isActive", editable: true },
  ]), []);

  if (isLoading) return <div style={{ height: 520 }}>Loading…</div>;

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <button onClick={() => crt.mutate({ fullName: "New User", email: "new@ex.com", role: "member", isActive: true, orgId })}>
          Add
        </button>
        <button onClick={() => refetch()}>Refresh</button>
        {/* selection + delete -> del.mutate(selectedId) */}
      </div>

      <div className="ag-theme-quartz" style={{ height: 520, width: "100%" }}>
        <AgGrid
          rowData={data}
          columnDefs={columnDefs}
          defaultColDef={{ editable: true, sortable: true, filter: true }}
          animateRows
          getRowId={(params: GetRowIdParams<User>) => params.data.id}
          onCellValueChanged={(e:any) => {
            const field = e.colDef.field!;
            const patch = { id: e.data.id, [field]: e.newValue };
            upd.mutate(patch);
          }}
        />
      </div>
    </div>
  );
}
```

---

## 10) Page Mount

### `/mothership/src/app/users/page.tsx`
```tsx
"use client";
import UsersGrid from "@/modules/users/ui/components/UsersGrid";

export default function UsersPage() {
  // orgId should come from auth/session; placeholder for now
  const orgId = "00000000-0000-0000-0000-000000000000";
  return <UsersGrid orgId={orgId} />;
}
```

---

## 11) Notes
- Realtime and polling both update the same React Query cache key → **single source of truth**.
- `attachUsersRealtime` must be detached on unmount (the hook does this automatically).
- For conflict handling, compare `updatedAt`; reject stale updates server-side and surface a friendly message in UI.
- Consider batch endpoints for bulk editing later (`/app/api/users/bulk/route.ts`).

# 12) Quick Start Checklist

1. Define `User` model in **Prisma** → migrate.
2. Enable Supabase Realtime for `User`; add RLS policies.
3. Implement `PrismaUserRepository` and wire all **Commands**, **Queries**, and **Use Cases** with static methods.
4. Create Next.js API routes under `/src/app/api/users` using static method calls.
5. Build React Query hooks `/src/modules/users/ui/hooks/useUsers.ts`.
6. Drop in `UsersGrid.tsx` and mount at `/src/app/users/page.tsx`.
7. Attach Supabase realtime to keep `["users", params]` cache in sync.
8. (Optional) Create Server Actions for form handling using static method calls.

---
