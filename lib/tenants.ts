export const TENANTS = [
  {
    id: "google",
    name: "Google",
    color: "#4285F4",
    bgColor: "#E8F0FE",
  },
  {
    id: "amazon",
    name: "Amazon",
    color: "#FF9900",
    bgColor: "#FFF4E5",
  },
  {
    id: "facebook",
    name: "Facebook",
    color: "#1877F2",
    bgColor: "#E7F3FF",
  },
] as const;

export type TenantId = (typeof TENANTS)[number]["id"];

export const DEFAULT_TENANT = TENANTS[0].id;

export function getTenantById(id: string) {
  return TENANTS.find((tenant) => tenant.id === id);
}

export function isValidTenant(id: string): id is TenantId {
  return TENANTS.some((tenant) => tenant.id === id);
}
