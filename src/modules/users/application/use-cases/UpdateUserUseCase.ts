import type { OperationContext } from "@/shared/domain/BaseEntity";
import { UpdateUser } from "../commands/UpdateUser";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";
import type { UpdateUserInput } from "../../domain/entities/User";

export class UpdateUserUseCase {
  static async execute(ctx: OperationContext, input: UpdateUserInput) {
    const repo = new PrismaUserRepository();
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