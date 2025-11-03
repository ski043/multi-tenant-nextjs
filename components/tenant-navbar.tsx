"use client";

import { TENANTS, type TenantId } from "@/lib/tenants";

import { useState, useTransition } from "react";

import { Check } from "lucide-react";
import { switchTenant } from "@/app/actions";

interface TenantNavbarProps {
  currentTenantId: TenantId;
}

export function TenantNavbar({ currentTenantId }: TenantNavbarProps) {
  const [isPending, startTransition] = useTransition();
  const [showDropdown, setShowDropdown] = useState(false);

  const currentTenant = TENANTS.find((t) => t.id === currentTenantId);

  const handleTenantSwitch = (tenantId: TenantId) => {
    startTransition(async () => {
      await switchTenant(tenantId);
      setShowDropdown(false);
    });
  };

  return (
    <div className="border-b bg-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">
              Organization:
            </span>
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                disabled={isPending}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-background hover:bg-accent transition-colors disabled:opacity-50"
                style={{
                  borderColor: currentTenant?.color,
                }}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: currentTenant?.color }}
                />
                <span className="font-semibold">{currentTenant?.name}</span>
                <svg
                  className={`w-4 h-4 transition-transform ${
                    showDropdown ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </button>

              {showDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowDropdown(false)}
                  />
                  <div className="absolute top-full mt-2 left-0 w-64 bg-card border rounded-lg shadow-xl z-20">
                    <div className="p-2 space-y-1">
                      {TENANTS.map((tenant) => (
                        <button
                          key={tenant.id}
                          onClick={() => handleTenantSwitch(tenant.id)}
                          disabled={isPending}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-accent transition-colors disabled:opacity-50 text-left"
                          style={{
                            backgroundColor:
                              tenant.id === currentTenantId
                                ? tenant.bgColor
                                : "transparent",
                          }}
                        >
                          <div
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: tenant.color }}
                          />
                          <span className="font-medium flex-1">
                            {tenant.name}
                          </span>
                          {tenant.id === currentTenantId && (
                            <Check
                              className="w-4 h-4"
                              style={{ color: tenant.color }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="text-sm">
            <span className="text-muted-foreground">Tenant ID:</span>{" "}
            <code className="px-2 py-1 bg-muted rounded text-xs font-mono">
              {currentTenantId}
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
