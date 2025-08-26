/**
 * Base interface for all domain entities that require organization scoping.
 * Every business entity in a multi-tenant SaaS should extend this.
 */
export interface BaseEntity {
  id: string;
  orgId: string;
  createdAt: string; // ISO datetime
  updatedAt: string; // ISO datetime
}

/**
 * Base input types for entity operations
 */
export type BaseCreateInput<T> = Omit<T, "id" | "createdAt" | "updatedAt" | "orgId">;
export type BaseUpdateInput<T> = Partial<T> & { id: string };

/**
 * Context object passed to all repository operations
 */
export interface OperationContext {
  orgId: string;
  userId?: string; // For audit trails
}

/**
 * Standard query parameters for list operations
 */
export interface ListParams {
  q?: string;        // Search query
  limit?: number;    // Page size (default: 50)
  offset?: number;   // Skip records (default: 0)
  sortBy?: string;   // Sort field
  sortOrder?: 'asc' | 'desc';
}
