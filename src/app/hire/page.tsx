/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { EMAIL, LINKEDIN, NAME, SITE_URL, abs, og, person } from "@/lib/site";

const title = "Hire a Freelance Backend Engineer";
const description =
  "Hire Muhammad Rahmatullah, a senior backend engineer in Jakarta, for freelance, contract or full-time remote work in Ruby on Rails, Elixir and Node.js.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/hire" },
  openGraph: og("/hire", `${title}: ${NAME}`, { description }),
};

const services = [
  {
    name: "Backend and API development",
    desc: "New services and features in Ruby on Rails, Elixir/Phoenix or Node.js, on PostgreSQL or MySQL.",
    proof: "Work history",
    href: "/about#experience",
  },
  {
    name: "Bank, payment and partner integrations",
    desc: "Disbursement, repayment, cancellation and reconciliation with outside APIs. I led a digital bank integration at Kredivo and built 11 integration services at Mekari.",
    proof: "Digital bank case study",
    href: "/blog/digital-bank-channeling-integration",
  },
  {
    name: "Database and data pipeline performance",
    desc: "Slow queries, ETL jobs and ingestion. I took one ingestion job from 10 minutes to 20 seconds.",
    proof: "ETL optimization case study",
    href: "/blog/lender-snapshot-etl-optimization",
  },
  {
    name: "Internal tools and full-stack products",
    desc: "Admin tools, CRMs and first versions of products, with React on the front end.",
    proof: "Sales CRM case study",
    href: "/blog/umkm-sales-crm",
  },
  {
    name: "System architecture and CTO-as-a-service",
    desc: "Design docs, architecture and legacy refactors for startups and growing businesses, through my studio, Duonout.",
    proof: "duonout.com",
    href: "https://www.duonout.com/",
  },
];

const engagements = [
  {
    kind: "Freelance",
    desc: "Projects with a clear scope. I work full-time at Kredivo, so freelance work is part-time.",
  },
  {
    kind: "Studio",
    desc: "Larger builds that need frontend and backend go through Duonout, the two-person studio I run with Fajar Saputro Juliantoro.",
  },
  {
    kind: "Full-time",
    desc: "I'm open to hearing about senior backend and software engineer roles, remote or in Jakarta.",
  },
];

const hireLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${abs("/hire")}#webpage`,
      url: abs("/hire"),
      name: title,
      description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": person["@id"] },
    },
    person,
    ...services.map((s) => ({
      "@type": "Service",
      name: s.name,
      description: s.desc,
      serviceType: s.name,
      url: abs("/hire"),
      provider: { "@id": person["@id"] },
    })),
  ],
};

export default function HirePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hireLd) }}
      />

      <div className="intro">
        <h1>Hire a freelance backend engineer</h1>
        <p>
          I&apos;m {NAME}, a senior software engineer in Jakarta, Indonesia
          (UTC+7). I&apos;ve written backend code professionally since 2017,
          mostly in fintech: Kredivo, Stockbit and Mekari. I&apos;m available
          for freelance and contract work, and open to full-time offers.
        </p>
        <ul className="links-inline">
          <li>
            <a href={`mailto:${EMAIL}?subject=Work%20inquiry`}>Email me about work</a>
          </li>
          <li>
            <a href="/resume.pdf">Résumé (PDF)</a>
          </li>
          <li>
            <a href={LINKEDIN} rel="me">
              LinkedIn
            </a>
          </li>
        </ul>
      </div>

      <section aria-labelledby="services">
        <h2 id="services">What I can help with</h2>
        <ul className="entries stacked">
          {services.map((s) => (
            <li key={s.name}>
              <div className="what">
                <h3>{s.name}</h3>
                <span className="sub">{s.desc}</span>
                {s.href.startsWith("/") ? (
                  <Link href={s.href}>{s.proof}</Link>
                ) : (
                  <a href={s.href}>{s.proof}</a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="engagements">
        <h2 id="engagements">Ways to work together</h2>
        <ul className="entries">
          {engagements.map((e) => (
            <li key={e.kind}>
              <span className="when">{e.kind}</span>
              <div className="what">{e.desc}</div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="start">
        <h2 id="start">What to send me</h2>
        <p>
          For a project: what you&apos;re building, the current stack, the
          deadline and the budget range. For a role: the job description,
          location or time zone, and salary range. Email{" "}
          <a href={`mailto:${EMAIL}?subject=Work%20inquiry`}>{EMAIL}</a>, or use
          WhatsApp or Telegram from the <Link href="/contact">contact page</Link>.
        </p>
      </section>
    </>
  );
}
