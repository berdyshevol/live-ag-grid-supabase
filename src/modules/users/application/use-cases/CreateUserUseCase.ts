import { CreateUser } from "../commands/CreateUser";
import type { UserRepository } from "../../domain/repositories/UserRepository";
import type { CreateUserInput } from "../../domain/entities/User";

export class CreateUserUseCase {
  constructor(private repo: UserRepository) {}
  
  async execute(ctx: { orgId: string }, input: CreateUserInput) {
    const createCommand = new CreateUser(this.repo);
    const user = await createCommand.exec(ctx, input);
    
    // TODO: Future orchestration will include:
    // - Domain events: await this.eventBus.publish(new UserCreatedEvent(user))
    // - Welcome emails: await this.emailService.sendWelcomeEmail(user)
    // - Audit logging: await this.auditService.log('USER_CREATED', { userId: user.id })
    // - Team notifications: await this.notificationService.notifyTeam(user)
    // - Analytics tracking: await this.analytics.track('user_created', user)
    // - Integration webhooks: await this.webhookService.trigger('user.created', user)
    
    return user;
  }
}