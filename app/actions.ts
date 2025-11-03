"use server";

import { setTenantCookie } from "@/lib/tenant-cookie";
import { type TenantId } from "@/lib/tenants";
import { revalidatePath } from "next/cache";

export async function switchTenant(tenantId: TenantId) {
  await setTenantCookie(tenantId);
  revalidatePath("/");
  revalidatePath("/create");
}
