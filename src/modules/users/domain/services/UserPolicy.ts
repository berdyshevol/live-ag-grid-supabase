import type { User } from "../entities/User";

export function ensureUserValid(u: Partial<User>) {
  if (u.email && !u.email.includes("@")) {
    throw new Error("Invalid email format");
  }
  if (u.role && !["admin", "manager", "member"].includes(u.role)) {
    throw new Error("Invalid role");
  }
  if (u.fullName && u.fullName.trim().length < 2) {
    throw new Error("Full name must be at least 2 characters");
  }
}