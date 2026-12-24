/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { experiences, talks } from "@/lib/career";
import { getSortedPostsData } from "@/lib/posts";
import { EMAIL, GITHUB, LINKEDIN, NAME, ROLE, SITE_URL, TITLES, person, og } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${NAME}, ${ROLE} in Jakarta` },
  alternates: { canonical: "/" },
  openGraph: og("/", `${NAME}, ${ROLE}`),
};

const results = [
  { what: "Data ingestion job", where: "Kredivo", before: "10 min", after: "20 s" },
  {
    what: "Lender data snapshot query",
    where: "Kredivo",
    before: "2–3 min",
    after: "14 s",
    href: "/blog/lender-snapshot-etl-optimization",
  },
  { what: "Internal tool CI pipeline", where: "Kredivo", before: "30 min", after: "15 min" },
  { what: "Customer-reported issues", where: "Mekari", before: "", after: "−80%" },
  { what: "Video API running cost", where: "41 Studio", before: "", after: "−50%" },
];

const profileLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: SITE_URL,
  mainEntity: person,
};

export default function Home() {
  const posts = getSortedPostsData();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileLd) }}
      />

      <div className="intro">
        <h1>
          {NAME}, <span className="titles">{TITLES}</span>
        </h1>
        <p>
          I&apos;m a senior software engineer at Kredivo in Jakarta. I work on
          the lending side: bank partner integrations, the internal tools that
          disburse and collect loans, and the data jobs behind them.
        </p>
        <p>
          Before Kredivo I built a real-time crypto market data service in
          Elixir at Stockbit, bank and merchant integrations for jurnal.id at
          Mekari, and Rails apps at two Bandung agencies. I&apos;ve been
          writing backend code for a living since 2017.
        </p>
        <p>
          On the side I run <a href="https://www.duonout.com/">Duonout</a>, a
          two-person engineering studio, with Fajar Saputro Juliantoro. We do
          architecture and product builds for startups and growing businesses.
        </p>
        <p>
          I&apos;m available for freelance backend work and open to full-time
          offers. <Link href="/hire">See how to hire me</Link>.
        </p>
        <ul className="links-inline">
          <li>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </li>
          <li>
            <a href={GITHUB} rel="me">
              GitHub
            </a>
          </li>
          <li>
            <a href={LINKEDIN} rel="me">
              LinkedIn
            </a>
          </li>
          <li>
            <a href="/resume.pdf">Résumé (PDF)</a>
          </li>
        </ul>
      </div>

      <section aria-labelledby="writing">
        <h2 id="writing">Writing</h2>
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
      </section>

      <section aria-labelledby="results">
        <h2 id="results">A few numbers from production</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>What</th>
                <th>Where</th>
                <th className="num">Before</th>
                <th className="num">After</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.what}>
                  <td>{r.href ? <Link href={r.href}>{r.what}</Link> : r.what}</td>
                  <td className="muted">{r.where}</td>
                  <td className="num muted">{r.before || "–"}</td>
                  <td className="num">{r.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="work">
        <h2 id="work">Work</h2>
        <ul className="entries">
          {experiences.map((e) => (
            <li key={e.company}>
              <span className="when">{e.period.replace(/\b[A-Z][a-z]+ /g, "")}</span>
              <div className="what">
                <Link href={`/about#${e.slug}`} className="title">
                  {e.company}
                </Link>
                <span className="sub">
                  {e.role}. {e.summary}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="talks">
        <h2 id="talks">Talks and mentoring</h2>
        <ul className="entries">
          {talks.map((t) => (
            <li key={t.title}>
              <span className="when">{t.year}</span>
              <div className="what">
                <a href={t.href} className="title">
                  {t.title}
                </a>
                <span className="sub">{t.where}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
