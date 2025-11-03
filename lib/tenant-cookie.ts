import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_TENANT, isValidTenant, type TenantId } from "./tenants";

const TENANT_COOKIE_NAME = "selected-tenant";

export async function getCurrentTenant(): Promise<TenantId> {
  const cookieStore = await cookies();
  const tenantCookie = cookieStore.get(TENANT_COOKIE_NAME);

  if (tenantCookie?.value && isValidTenant(tenantCookie.value)) {
    return tenantCookie.value;
  }

  return DEFAULT_TENANT;
}

export async function setTenantCookie(tenantId: TenantId) {
  const cookieStore = await cookies();
  cookieStore.set(TENANT_COOKIE_NAME, tenantId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: "lax",
  });
}
