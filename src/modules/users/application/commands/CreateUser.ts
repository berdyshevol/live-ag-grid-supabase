import type { OperationContext } from "@/shared/domain/BaseEntity";
import type { CreateUserInput } from "../../domain/entities/User";
import { ensureUserValid } from "../../domain/services/UserPolicy";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class CreateUser {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, input: CreateUserInput) {
    ensureUserValid(input);
    return this.repo.create(ctx, input);
  }
}