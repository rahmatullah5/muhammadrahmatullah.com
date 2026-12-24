/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { getAllPostIds, getPostData } from "@/lib/posts";
import { NAME, SITE_URL, abs, og } from "@/lib/site";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const post = await getPostData(id);
  const description = post.excerpt || `${post.title}, a case study by ${NAME}.`;
  const url = `/blog/${id}`;

  return {
    title: post.title,
    description,
    keywords: post.tags,
    alternates: { canonical: url },
    openGraph: og(url, post.title, {
      type: "article",
      description,
      publishedTime: post.date,
      modifiedTime: (post.updated as string | undefined) ?? post.date,
      authors: [SITE_URL],
      tags: post.tags || [],
    }),
    twitter: { card: "summary_large_image", title: post.title, description, images: ["/og-image.png"] },
  };
}

export async function generateStaticParams() {
  return getAllPostIds().map((p) => ({ id: p.params.id }));
}

export default async function Post({ params }: { params: Params }) {
  const { id } = await params;
  const post = await getPostData(id);
  const url = abs(`/blog/${id}`);

  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt || "",
      datePublished: post.date,
      dateModified: (post.updated as string | undefined) ?? post.date,
      url,
      mainEntityOfPage: url,
      image: abs("/og-image.png"),
      inLanguage: "en",
      keywords: post.tags?.join(", ") || "",
      author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: NAME, url: SITE_URL },
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Writing", item: abs("/blog") },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
      <header className="post-head">
        <nav aria-label="Breadcrumb" className="post-meta">
          <Link href="/blog">Writing</Link>
        </nav>
        <h1>{post.title}</h1>
        <p className="post-meta">
          <time dateTime={post.date}>{format(parseISO(post.date), "d MMMM yyyy")}</time>
          {post.tags?.length ? <> · {post.tags.join(", ")}</> : null}
        </p>
      </header>

      <div className="prose" dangerouslySetInnerHTML={{ __html: post.contentHtml || "" }} />

      <p className="post-cta">
        Need similar work done? I take freelance backend projects and job
        offers. <Link href="/hire">Hire me</Link>.
      </p>

      <Link href="/blog" className="back">
        ← All writing
      </Link>
    </article>
  );
}
