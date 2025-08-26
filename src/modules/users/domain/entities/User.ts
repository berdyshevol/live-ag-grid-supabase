import type { BaseEntity, BaseCreateInput, BaseUpdateInput } from "@/shared/domain/BaseEntity";

export type Role = "admin" | "manager" | "member";

export interface User extends BaseEntity {
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
}

// Input types using base types for consistency
export type CreateUserInput = BaseCreateInput<User>;
export type UpdateUserInput = BaseUpdateInput<User>;