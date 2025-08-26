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