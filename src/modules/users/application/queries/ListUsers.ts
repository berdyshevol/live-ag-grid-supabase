import type { UserRepository } from "../../domain/repositories/UserRepository";

export class ListUsers {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: { orgId: string }, params: { q?: string; limit?: number; offset?: number }) {
    return this.repo.list({ orgId: ctx.orgId, ...params });
  }
}