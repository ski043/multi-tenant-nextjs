import "server-only";

import { DocumentStore } from "ravendb";
import { TenantId } from "./tenants";
import { TenantedDocumentSession } from "./tenanted-session";

const urls = ["http://localhost:8080"];
const databaseName = "multi-tenant";

// We use 'globalThis' to cache the DocumentStore instance in development.
// This prevents Next.js hot-reloading from creating multiple instances.
const globalWithStore = globalThis as typeof globalThis & {
  documentStore?: DocumentStore;
};

let store: DocumentStore;

if (process.env.NODE_ENV === "production") {
  // In production, just create the store.
  store = createStore();
} else {
  // In development, reuse the cached store if it exists.
  if (!globalWithStore.documentStore) {
    globalWithStore.documentStore = createStore();
  }
  store = globalWithStore.documentStore;
}

function createStore() {
  // Create the DocumentStore
  // For an unsecured, local server, you can omit 'authOptions'
  const documentStore = new DocumentStore(urls, databaseName);

  // Optional: Set conventions for the store
  // documentStore.conventions....

  // Initialize the store
  documentStore.initialize();

  console.log("RavenDB DocumentStore initialized.");
  return documentStore;
}

// Export the single, initialized store
export const documentStore = store;

/**
 * Factory function to create a tenant-aware session.
 * This session automatically:
 * - Filters all queries by tenantId
 * - Sets tenantId when storing entities
 * - Validates tenantId when loading entities
 * - Prevents cross-tenant data access
 *
 * @param tenantId - The current tenant ID
 * @returns A TenantedDocumentSession instance
 */
export function openTenantedSession(
  tenantId: TenantId
): TenantedDocumentSession {
  const session = documentStore.openSession();
  return new TenantedDocumentSession(session, tenantId);
}
