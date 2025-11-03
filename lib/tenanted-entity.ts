import { TenantId } from "./tenants";

/**
 * Interface for entities that belong to a specific tenant.
 * All tenanted entities must implement this interface.
 */
export interface ITenantedEntity {
  tenantId: TenantId;
}

/**
 * Type guard to check if an object implements ITenantedEntity
 */
export function isTenantedEntity(obj: unknown): obj is ITenantedEntity {
  return obj !== null && typeof obj === "object" && "tenantId" in obj;
}
