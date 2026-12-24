// app/sitemap.ts
import { MetadataRoute } from 'next';
import api from "@/app/service/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.sundara-moorthy.com";

  console.log("🔧 Generating sitemap at build time...");

  // 1. Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/experience`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  // 2. Blog posts - fetch using axios with headers
  let blogPosts: MetadataRoute.Sitemap = [];

  try {
    console.log("🌐 Fetching blogs from API...");
    console.log("📡 API URL:", process.env.NEXT_PUBLIC_API_URL);
    console.log("📡 Site ID:", process.env.NEXT_PUBLIC_SITE_ID);

    // Use the axios instance that includes the x-site-id header
    const response = await api.get("/blog/get/all");

    console.log("📊 Blog API response status:", response.status);

    if (response.data) {
      const result = response.data;
      console.log("📦 Blog API response structure:", Object.keys(result));

      // Handle the response format: { success: true, data: [...] }
      const posts = result?.data || [];

      console.log(`📝 Found ${posts.length} blog posts`);

      blogPosts = posts.map((post: any) => ({
        url: `${baseUrl}/insights/${post.slug || post.id}`,
        lastModified: new Date(post.updatedAt || post.createdAt || new Date()),
        changeFrequency: "weekly" as const,
        priority: 0.7,
      }));

      // Log first few posts for debugging
      if (posts.length > 0) {
        console.log("📝 First blog post:", {
          title: posts[0].title,
          slug: posts[0].slug,
          url: `${baseUrl}/articles/${posts[0].slug}`,
        });
      }
    }
  } catch (error) {
    console.error("❌ Error fetching blog posts:");
    // Type-safe error handling
    if (error && typeof error === "object" && "response" in error) {
      const axiosError = error as {
        response?: { status?: number; data?: unknown; headers?: unknown };
        request?: unknown;
        message?: string;
      };
      if (axiosError.response) {
        console.error("   Status:", axiosError.response.status);
        console.error("   Data:", axiosError.response.data);
        console.error("   Headers:", axiosError.response.headers);
      } else if (axiosError.request) {
        console.error("   No response received:", axiosError.request);
      } else {
        console.error("   Error:", axiosError.message);
      }
    } else if (error instanceof Error) {
      console.error("   Error:", error.message);
    } else {
      console.error("   Unknown error:", error);
    }
  }

  // 3. Portfolio items - fetch using axios with headers
  let projectsItems: MetadataRoute.Sitemap = [];

  try {
    console.log("🌐 Fetching portfolio from API...");

    // Use the axios instance that includes the x-site-id header
    const response = await api.get("/projects/get");

    console.log("📊 Portfolio API response status:", response.status);

    if (response.data) {
      const result = response.data;
      const apps = result?.data || [];

      console.log(`📝 Found ${apps.length} portfolio items`);

      projectsItems = apps
        .filter((app: any) => app.slug) // Just check if slug exists
        .map((app: any) => ({
          url: `${baseUrl}/project/${app.slug}`,
          lastModified: new Date(app.updatedAt || app.createdAt || new Date()),
          changeFrequency: "monthly" as const,
          priority: 0.6,
        }));
    }
  } catch (error) {
    console.error("❌ Error fetching portfolio items:");
    // Type-safe error handling
    if (error && typeof error === "object" && "response" in error) {
      const axiosError = error as {
        response?: { status?: number; data?: unknown };
        request?: unknown;
        message?: string;
      };
      if (axiosError.response) {
        console.error("   Status:", axiosError.response.status);
        console.error("   Data:", axiosError.response.data);
      } else if (axiosError.request) {
        console.error("   No response received:", axiosError.request);
      } else {
        console.error("   Error:", axiosError.message);
      }
    } else if (error instanceof Error) {
      console.error("   Error:", error.message);
    } else {
      console.error("   Unknown error:", error);
    }
  }
  // Combine all
  return [...staticPages, ...blogPosts, ...projectsItems];
}