import "server-only";

import { IDocumentSession, IDocumentQuery } from "ravendb";
import { TenantId } from "./tenants";
import { isTenantedEntity } from "./tenanted-entity";

/**
 * TenantedDocumentSession - A decorator around RavenDB's IDocumentSession
 * that automatically enforces tenant isolation for all CRUD operations.
 *
 * This prevents developers from accidentally:
 * - Querying data without tenant filtering
 * - Storing entities without setting tenantId
 * - Loading entities from other tenants
 *
 * Security by default - no manual tenant checks needed!
 */
export class TenantedDocumentSession {
  constructor(
    private session: IDocumentSession,
    private currentTenantId: TenantId
  ) {}

  /**
   * Query documents with automatic tenant filtering.
   * Automatically adds .whereEquals("tenantId", currentTenantId) to all queries.
   */
  query<T extends object>(options: {
    collection: string;
    indexName?: string;
  }): IDocumentQuery<T> {
    const query = this.session.query<T>(options);

    // Note: We can't check the generic type T at runtime in TypeScript,
    // so we rely on the convention that all entities in tenanted collections
    // implement ITenantedEntity. The filtering happens automatically.
    // For non-tenanted collections, this will be a no-op (they won't have tenantId field).

    return query.whereEquals("tenantId", this.currentTenantId);
  }

  /**
   * Store an entity with automatic tenant assignment.
   * If entity implements ITenantedEntity, sets tenantId to current tenant.
   */
  async store<T extends object>(entity: T, id?: string): Promise<void> {
    if (isTenantedEntity(entity)) {
      // Automatically set the current tenant
      // We know this is safe because isTenantedEntity checks for tenantId property
      entity.tenantId = this.currentTenantId;
      console.log(`[Decorator] Set tenantId to: ${this.currentTenantId}`);
    } else {
      console.log(
        `[Decorator] Entity is not tenanted, skipping tenantId assignment`
      );
    }

    if (id) {
      return this.session.store(entity, id);
    }
    return this.session.store(entity);
  }

  /**
   * Load an entity by ID with automatic tenant validation.
   * Throws error if attempting to load another tenant's entity.
   */
  async load<T extends object>(id: string): Promise<T | null> {
    const entity = await this.session.load<T>(id);

    if (entity && isTenantedEntity(entity)) {
      if (entity.tenantId !== this.currentTenantId) {
        throw new Error(
          `Security violation: Attempted to access entity '${id}' belonging to tenant '${entity.tenantId}' while authenticated as tenant '${this.currentTenantId}'`
        );
      }
    }

    return entity;
  }

  /**
   * Delete an entity with automatic tenant validation.
   * Throws error if attempting to delete another tenant's entity.
   * Note: Deleting by ID is not supported - load the entity first.
   */
  delete<T extends object>(entity: T): void {
    if (isTenantedEntity(entity)) {
      if (entity.tenantId !== this.currentTenantId) {
        throw new Error(
          `Security violation: Attempted to delete entity belonging to tenant '${entity.tenantId}' while authenticated as tenant '${this.currentTenantId}'`
        );
      }
    }

    this.session.delete(entity);
  }

  /**
   * Save all changes made in this session.
   */
  async saveChanges(): Promise<void> {
    return this.session.saveChanges();
  }

  /**
   * Dispose the underlying session.
   */
  dispose(): void {
    this.session.dispose();
  }

  /**
   * Get the current tenant ID for this session.
   */
  getTenantId(): TenantId {
    return this.currentTenantId;
  }

  /**
   * Access to advanced session operations (use with caution).
   * Some operations may bypass tenant checks.
   */
  get advanced() {
    return this.session.advanced;
  }
}
