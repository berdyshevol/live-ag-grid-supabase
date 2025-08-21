import { prisma } from "@/shared/database/prisma";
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

export class PrismaUserRepository implements UserRepository {
  async list({ orgId, q, limit = 50, offset = 0 }: { orgId: string; q?: string; limit?: number; offset?: number }): Promise<User[]> {
    const where: any = { 
      orgId,  // 🔒 SECURITY: Always filter by orgId
      ...(q ? { 
        OR: [
          { fullName: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } }
        ]
      } : {}) 
    };
    
    const rows = await prisma.user.findMany({
      where, 
      take: limit, 
      skip: offset, 
      orderBy: { createdAt: "desc" },
    });
    
    return rows.map(mapPrismaToUser);
  }

  async create(input: CreateUserInput & { orgId: string }): Promise<User> {
    const row = await prisma.user.create({ 
      data: input
    });
    return mapPrismaToUser(row);
  }

  async update(input: UpdateUserInput & { orgId: string }): Promise<User> {
    const { id, orgId, ...updateData } = input;
    
    // 🔒 SECURITY FIX: Include orgId in where clause to prevent cross-org updates
    const row = await prisma.user.update({
      where: { 
        id,
        orgId  // Critical: Prevents updating users from other orgs
      },
      data: updateData,
    });
    
    return mapPrismaToUser(row);
  }

  async delete(id: string, orgId: string): Promise<void> {
    // 🔒 SECURITY FIX: Include orgId in where clause to prevent cross-org deletes
    await prisma.user.delete({ 
      where: { 
        id,
        orgId  // Critical: Prevents deleting users from other orgs
      } 
    });
  }
}