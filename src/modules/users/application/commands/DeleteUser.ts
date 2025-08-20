import type { UserRepository } from "../../domain/repositories/UserRepository";

export class DeleteUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: { orgId: string }, userId: string): Promise<void> {
    await this.repo.delete(userId, ctx.orgId);
  }
}