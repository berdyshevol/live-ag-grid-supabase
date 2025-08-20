import type { User, CreateUserInput, UpdateUserInput } from "../entities/User";

export interface UserRepository {
  list(params: { orgId: string; q?: string; limit?: number; offset?: number }): Promise<User[]>;
  create(input: CreateUserInput & { orgId: string }): Promise<User>;
  update(input: UpdateUserInput & { orgId: string }): Promise<User>;
  delete(id: string, orgId: string): Promise<void>;
}