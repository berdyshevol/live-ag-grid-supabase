import type { OperationContext } from "@/shared/domain/BaseEntity";
import { CreateUser } from "../commands/CreateUser";
import { PrismaUserRepository } from "../../infrastructure/repositories/PrismaUserRepository";
import type { CreateUserInput } from "../../domain/entities/User";

export class CreateUserUseCase {
  static async execute(ctx: OperationContext, input: CreateUserInput) {
    const repo = new PrismaUserRepository();
    const createCommand = new CreateUser(repo);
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