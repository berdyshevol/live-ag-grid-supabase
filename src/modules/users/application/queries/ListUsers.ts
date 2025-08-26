import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import type { UserRepository } from "../../domain/repositories/UserRepository";

export class ListUsers {
  constructor(private repo: UserRepository) {}
  
  async exec(ctx: OperationContext, params: ListParams) {
    return this.repo.list(ctx, params);
  }
}