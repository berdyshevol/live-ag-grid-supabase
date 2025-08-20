export type Role = "admin" | "manager" | "member";

export interface User {
  id: string;
  orgId: string;
  email: string;
  fullName: string;
  role: Role;
  isActive: boolean;
  updatedAt: string; // ISO
  createdAt: string; // ISO
}

// Input types for better type safety
export type CreateUserInput = Omit<User, "id" | "createdAt" | "updatedAt" | "orgId">;
export type UpdateUserInput = Partial<User> & { id: string };