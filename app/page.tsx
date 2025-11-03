import { getCurrentTenant } from "@/lib/tenant-cookie";
import { getTenantById } from "@/lib/tenants";
import { ITenantedEntity } from "@/lib/tenanted-entity";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { documentStore, openTenantedSession } from "@/lib/ravendb";

interface BlogPost extends ITenantedEntity {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  createdAt: string;
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

async function getData(): Promise<BlogPost[]> {
  const currentTenantId = await getCurrentTenant();
  const session = openTenantedSession(currentTenantId);

  try {
    // Query for documents filtered by tenantId - Multi-tenancy in action!
    const blogPosts = await session
      .query({ collection: "blogPosts" })
      .orderByDescending("createdAt")
      .all();

    console.log(
      `Fetched ${blogPosts.length} posts for tenant: ${currentTenantId}`
    );
    return blogPosts as BlogPost[];
  } finally {
    session.dispose();
  }
}

export default async function Home() {
  const blogPosts = await getData();
  const currentTenantId = await getCurrentTenant();
  const currentTenant = getTenantById(currentTenantId);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-4xl font-bold">My Blog</h1>
                {currentTenant && (
                  <span
                    className="px-3 py-1 rounded-full text-sm font-semibold"
                    style={{
                      backgroundColor: currentTenant.bgColor,
                      color: currentTenant.color,
                    }}
                  >
                    {currentTenant.name}
                  </span>
                )}
              </div>
              <p className="text-muted-foreground">
                Thoughts, stories and ideas for {currentTenant?.name}
              </p>
            </div>
            <Link href="/create">
              <Button size="lg">Create Post</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {blogPosts.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold text-muted-foreground mb-4">
              No blog posts yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Get started by creating your first blog post
            </p>
            <Link href="/create">
              <Button>Create Your First Post</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((blogPost) => (
              <Card
                key={blogPost.id}
                className="overflow-hidden hover:shadow-xl transition-shadow duration-300 py-0"
              >
                {blogPost.imageUrl && (
                  <div className="relative h-48 w-full bg-muted">
                    <Image
                      src={blogPost.imageUrl}
                      alt={blogPost.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                )}
                <CardContent className="pb-6">
                  <div className="mb-2">
                    <time className="text-sm text-muted-foreground">
                      {formatDate(blogPost.createdAt)}
                    </time>
                  </div>
                  <h2 className="text-2xl font-bold mb-3 line-clamp-2">
                    {blogPost.title}
                  </h2>
                  <p className="text-muted-foreground line-clamp-3 mb-4">
                    {blogPost.content}
                  </p>
                  <Button variant="outline" className="w-full">
                    Read More
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
