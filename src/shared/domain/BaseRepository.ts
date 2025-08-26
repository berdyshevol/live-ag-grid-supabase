import type { BaseEntity, BaseCreateInput, BaseUpdateInput, OperationContext, ListParams } from "./BaseEntity";

/**
 * Abstract base repository that enforces organization-level data isolation.
 * All domain repositories should extend this to ensure consistent multi-tenant behavior.
 * 
 * Benefits:
 * - Automatic orgId scoping in all queries
 * - Consistent error handling
 * - Standardized CRUD operations
 * - Security by default (prevents cross-org data access)
 */
export abstract class BaseRepository<T extends BaseEntity> {
  
  /**
   * Ensures all WHERE clauses include orgId for tenant isolation.
   * This is the core security mechanism for multi-tenant data access.
   */
  protected ensureOrgScope(where: any, orgId: string): any {
    return {
      ...where,
      orgId, // 🔒 Always filter by organization
    };
  }

  /**
   * Validates that the operation context contains required orgId.
   * Throws error if orgId is missing to prevent accidental cross-org access.
   */
  protected validateContext(ctx: OperationContext): void {
    if (!ctx.orgId) {
      throw new Error("Operation context must include orgId for multi-tenant security");
    }
  }

  /**
   * Standardizes list query parameters with defaults.
   */
  protected normalizeListParams(params: ListParams): Required<ListParams> {
    return {
      q: params.q || "",
      limit: Math.min(params.limit || 50, 1000), // Cap at 1000 for performance
      offset: params.offset || 0,
      sortBy: params.sortBy || "createdAt",
      sortOrder: params.sortOrder || "desc",
    };
  }

  /**
   * Creates search conditions for text fields.
   * Override in specific repositories for custom search logic.
   */
  protected createSearchConditions(q: string): any {
    // Default implementation - override in specific repositories
    return {};
  }

  // Abstract methods that must be implemented by concrete repositories
  abstract list(ctx: OperationContext, params: ListParams): Promise<T[]>;
  abstract create(ctx: OperationContext, input: BaseCreateInput<T>): Promise<T>;
  abstract update(ctx: OperationContext, input: BaseUpdateInput<T>): Promise<T>;
  abstract delete(ctx: OperationContext, id: string): Promise<void>;
  abstract findById(ctx: OperationContext, id: string): Promise<T | null>;
}
