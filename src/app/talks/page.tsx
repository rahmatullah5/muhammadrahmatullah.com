/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { mentoring, talks } from "@/lib/career";
import { NAME, SITE_URL, abs, og } from "@/lib/site";

const description =
  "Tech talks by Muhammad Rahmatullah on MySQL, Ruby on Rails APIs, man-in-the-middle attacks, coding principles and engineering careers, plus mentoring.";

export const metadata: Metadata = {
  title: "Talks: MySQL, Rails APIs & Security",
  description,
  alternates: { canonical: "/talks" },
  openGraph: og("/talks", `Talks by ${NAME}`),
};

const talksLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: abs("/talks"),
  name: `Talks by ${NAME}`,
  description,
  inLanguage: "en",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#person` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: talks.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.title,
      url: `${abs("/talks")}#${t.slug}`,
    })),
  },
};

export default function TalksPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(talksLd) }}
      />

      <div className="intro">
        <h1>Talks and mentoring</h1>
        <p>
          I speak to students, developer communities and other engineers about
          back-end development, databases, security and working as a software
          engineer.
        </p>
      </div>

      <section aria-labelledby="talks">
        <h2 id="talks">Talks</h2>
        <ul className="entries stacked">
          {talks.map((t) => (
            <li key={t.slug} id={t.slug}>
              <div className="what">
                <h3>{t.title}</h3>
                <span className="sub">
                  <time dateTime={t.date}>{t.when}</time> · {t.event}
                </span>
                <p>{t.summary}</p>
                {t.points && (
                  <ul>
                    {t.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                )}
                {t.link && (
                  <a href={t.link.href} aria-label={`${t.link.label}: ${t.title}`}>
                    {t.link.label}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mentoring">
        <h2 id="mentoring">Mentoring</h2>
        <ul className="entries">
          {mentoring.map((m) => (
            <li key={m.title}>
              <span className="when">{m.when}</span>
              <div className="what">
                {m.href ? (
                  <Link href={m.href} className="title">
                    {m.title}
                  </Link>
                ) : (
                  <span className="title">{m.title}</span>
                )}
                <span className="sub">{m.summary}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
