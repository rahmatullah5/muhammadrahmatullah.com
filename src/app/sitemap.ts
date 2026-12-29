/** @format */

import type { MetadataRoute } from "next";
import { getSortedPostsData } from "@/lib/posts";
import { abs, portrait } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getSortedPostsData();
  const latest = posts[0]?.date ? new Date(
        Math.max(...posts.map((p) => +new Date((p.updated as string | undefined) ?? p.date))),
      ) : new Date();

  return [
    { url: abs("/"), lastModified: latest, priority: 1, images: [portrait.url] },
    { url: abs("/about"), lastModified: latest, priority: 0.8 },
    { url: abs("/blog"), lastModified: latest, priority: 0.8 },
    { url: abs("/talks"), priority: 0.6 },
    { url: abs("/contact"), priority: 0.4 },
    ...posts.map((p) => ({
      url: abs(`/blog/${p.id}`),
      lastModified: new Date((p.updated as string | undefined) ?? p.date),
      priority: 0.7,
    })),
  ];
}
