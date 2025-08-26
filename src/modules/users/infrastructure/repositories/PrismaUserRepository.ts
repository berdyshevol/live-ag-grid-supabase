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