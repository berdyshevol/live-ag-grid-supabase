import type { UpdateUserInput } from "../../domain/entities/User";
import { ensureUserValid } from "../../domain/services/UserPolicy";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class UpdateUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: { orgId: string }, input: UpdateUserInput) {
    ensureUserValid(input);
    return this.repo.update({ ...input, orgId: ctx.orgId });
  }
}