import type { BaseRepository } from "@/shared/domain/BaseRepository";
import type { OperationContext, ListParams } from "@/shared/domain/BaseEntity";
import type { User, CreateUserInput, UpdateUserInput } from "../entities/User";

export interface UserRepository extends BaseRepository<User> {
  // Inherit base CRUD operations from BaseRepository
  
  // Domain-specific methods can be added here
  findByEmail(ctx: OperationContext, email: string): Promise<User | null>;
  findActiveUsers(ctx: OperationContext, params: ListParams): Promise<User[]>;
}