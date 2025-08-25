import { ListUsers } from "../queries/ListUsers";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";

export class ListUsersUseCase {
  static async execute(ctx: { orgId: string }, params: { q?: string; limit?: number; offset?: number }) {
    const repo = new PrismaUserRepository();
    // Execute the core domain operation
    const listQuery = new ListUsers(repo);
    const users = await listQuery.exec(ctx, params);
    
    // TODO: Future orchestration will include:
    // - Audit logging: await this.auditService.log('USERS_LISTED', { orgId: ctx.orgId })
    // - Analytics: await this.analytics.track('users_viewed', { orgId: ctx.orgId, count: users.length })
    // - Permission checks: await this.permissionService.canViewUsers(ctx.userId)
    // - Data filtering: await this.filterService.applyUserVisibilityRules(users, ctx)
    // - Cache warming: await this.cacheService.warmUserRelatedData(users)
    
    return users;
  }
}


