/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { getSortedPostsData } from "@/lib/posts";
import { NAME, og } from "@/lib/site";

export const metadata: Metadata = {
  title: "Writing about backend and full-stack work",
  description:
    "Posts by Muhammad Rahmatullah on Postgres, MySQL, fintech integrations, offline web apps and the projects he has built at work and on the side.",
  alternates: { canonical: "/blog" },
  openGraph: og("/blog", `Writing by ${NAME}`),
};

export default function BlogIndex() {
  const posts = getSortedPostsData();

  return (
    <>
      <div className="intro">
        <h1>Writing</h1>
        <p>
          Write-ups of projects I&apos;ve worked on: what the problem was, what
          I tried, and what changed. Partner names and business figures from
          my employers are left out.
        </p>
      </div>

      <section style={{ marginTop: 32 }}>
        {posts.length === 0 ? (
          <p className="muted">Nothing here yet.</p>
        ) : (
          <ul className="entries">
            {posts.map((p) => (
              <li key={p.id}>
                <time className="when" dateTime={p.date}>
                  {format(parseISO(p.date), "MMM yyyy")}
                </time>
                <div className="what">
                  <Link href={`/blog/${p.id}`} className="title">
                    {p.title}
                  </Link>
                  {p.excerpt && <span className="sub">{p.excerpt}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
