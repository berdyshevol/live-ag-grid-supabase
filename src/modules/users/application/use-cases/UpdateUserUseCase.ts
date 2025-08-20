import { UpdateUser } from "../commands/UpdateUser";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import type { UpdateUserInput } from "../../domain/entities/User";

export class UpdateUserUseCase {
  constructor(private repo: UserRepository) {}
  
  async execute(ctx: { orgId: string }, input: UpdateUserInput) {
    const updateCommand = new UpdateUser(this.repo);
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