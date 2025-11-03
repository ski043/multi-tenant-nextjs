"use server";

import { documentStore, openTenantedSession } from "@/lib/ravendb";
import { getCurrentTenant } from "@/lib/tenant-cookie";
import { type TenantId } from "@/lib/tenants";
import { redirect } from "next/navigation";

export interface BlogPost {
  id?: string;
  tenantId: TenantId;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
  "@metadata"?: {
    "@collection": string;
  };
}

export async function createBlogPost(data: {
  title: string;
  content: string;
  imageUrl: string;
}) {
  const currentTenantId = await getCurrentTenant();
  const session = openTenantedSession(currentTenantId);

  try {
    const blogPost: BlogPost = {
      ...data,
      tenantId: currentTenantId,
      createdAt: new Date().toISOString(),
      "@metadata": {
        "@collection": "blogPosts", // Explicitly set the collection
      },
    };

    await session.store(blogPost, "blogPosts/");

    await session.saveChanges();
  } catch {
    throw new Error("Failed to create blog post");
  } finally {
    session.dispose();
  }
  redirect("/");
}
