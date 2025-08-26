/**
 * EXAMPLE: How to implement the BaseRepository pattern for a new domain module
 * This shows the consistent structure you'll use for all 50 modules.
 * 
 * Copy this pattern for: Tasks, Invoices, Teams, Documents, etc.
 */

import type { BaseEntity, BaseCreateInput, BaseUpdateInput, OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import { BaseRepository } from "@/shared/domain/BaseRepository";

// 1. Domain Entity (extends BaseEntity for consistent orgId + timestamps)
export interface Project extends BaseEntity {
  name: string;
  description: string;
  status: "active" | "completed" | "archived";
  ownerId: string;
  budget?: number;
}

export type CreateProjectInput = BaseCreateInput<Project>;
export type UpdateProjectInput = BaseUpdateInput<Project>;

// 2. Domain Repository Interface (extends BaseRepository)
export interface ProjectRepository extends BaseRepository<Project> {
  // Domain-specific methods
  findByOwner(ctx: OperationContext, ownerId: string): Promise<Project[]>;
  findActiveProjects(ctx: OperationContext, params: ListParams): Promise<Project[]>;
}

// 3. Infrastructure Repository (extends BaseRepository, implements ProjectRepository)
export class PrismaProjectRepository extends BaseRepository<Project> implements ProjectRepository {
  
  // Override search logic for projects
  protected createSearchConditions(q: string): any {
    return q ? {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } }
      ]
    } : {};
  }

  // Implement required base methods
  async list(ctx: OperationContext, params: ListParams): Promise<Project[]> {
    this.validateContext(ctx);
    const normalizedParams = this.normalizeListParams(params);
    
    const where = this.ensureOrgScope(
      this.createSearchConditions(normalizedParams.q),
      ctx.orgId
    );
    
    const rows = await prisma.project.findMany({
      where,
      take: normalizedParams.limit,
      skip: normalizedParams.offset,
      orderBy: { [normalizedParams.sortBy]: normalizedParams.sortOrder },
    });
    
    return rows.map(mapPrismaToProject);
  }

  async create(ctx: OperationContext, input: CreateProjectInput): Promise<Project> {
    this.validateContext(ctx);
    
    const row = await prisma.project.create({ 
      data: { ...input, orgId: ctx.orgId }
    });
    
    return mapPrismaToProject(row);
  }

  async update(ctx: OperationContext, input: UpdateProjectInput): Promise<Project> {
    this.validateContext(ctx);
    const { id, ...updateData } = input;
    
    const row = await prisma.project.update({
      where: this.ensureOrgScope({ id }, ctx.orgId),
      data: updateData,
    });
    
    return mapPrismaToProject(row);
  }

  async delete(ctx: OperationContext, id: string): Promise<void> {
    this.validateContext(ctx);
    
    await prisma.project.delete({ 
      where: this.ensureOrgScope({ id }, ctx.orgId)
    });
  }

  async findById(ctx: OperationContext, id: string): Promise<Project | null> {
    this.validateContext(ctx);
    
    const row = await prisma.project.findFirst({
      where: this.ensureOrgScope({ id }, ctx.orgId)
    });
    
    return row ? mapPrismaToProject(row) : null;
  }

  // Domain-specific methods
  async findByOwner(ctx: OperationContext, ownerId: string): Promise<Project[]> {
    this.validateContext(ctx);
    
    const rows = await prisma.project.findMany({
      where: this.ensureOrgScope({ ownerId }, ctx.orgId)
    });
    
    return rows.map(mapPrismaToProject);
  }

  async findActiveProjects(ctx: OperationContext, params: ListParams): Promise<Project[]> {
    this.validateContext(ctx);
    const normalizedParams = this.normalizeListParams(params);
    
    const where = this.ensureOrgScope({
      status: "active",
      ...this.createSearchConditions(normalizedParams.q)
    }, ctx.orgId);
    
    const rows = await prisma.project.findMany({
      where,
      take: normalizedParams.limit,
      skip: normalizedParams.offset,
      orderBy: { [normalizedParams.sortBy]: normalizedParams.sortOrder },
    });
    
    return rows.map(mapPrismaToProject);
  }
}

// 4. Commands (same pattern as Users)
export class CreateProject {
  constructor(private repo: ProjectRepository) {}
  
  async exec(ctx: OperationContext, input: CreateProjectInput) {
    // Domain validation here
    return this.repo.create(ctx, input);
  }
}

// 5. Use Cases (same pattern as Users)
export class CreateProjectUseCase {
  static async execute(ctx: OperationContext, input: CreateProjectInput) {
    const repo = new PrismaProjectRepository();
    const createCommand = new CreateProject(repo);
    const project = await createCommand.exec(ctx, input);
    
    // TODO: Orchestration (events, notifications, etc.)
    
    return project;
  }
}

// 6. API Routes would look like:
/*
export async function POST(req: Request) {
  try {
    const { orgId, userId } = await getAuthContext();
    const body = await req.json();

    const project = await CreateProjectUseCase.execute({ orgId, userId }, body);
    
    return NextResponse.json(project);
  } catch (error) {
    return handleApiError(error);
  }
}
*/

// Helper function (same pattern for all modules)
function mapPrismaToProject(prismaProject: any): Project {
  return {
    id: prismaProject.id,
    orgId: prismaProject.orgId,
    name: prismaProject.name,
    description: prismaProject.description,
    status: prismaProject.status,
    ownerId: prismaProject.ownerId,
    budget: prismaProject.budget,
    updatedAt: prismaProject.updatedAt.toISOString(),
    createdAt: prismaProject.createdAt.toISOString(),
  };
}

// Import prisma (would be at top of real file)
declare const prisma: any;
