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