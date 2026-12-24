/** @format */

import type { Metadata } from "next";
import { certifications, championship, experiences, talks } from "@/lib/career";
import { NAME, abs, person, og } from "@/lib/site";

export const metadata: Metadata = {
  title: "About: Work History, Talks & Education",
  description:
    "Work history, talks, open source, education and certifications of Muhammad Rahmatullah, senior software engineer at Kredivo (previously Stockbit, Mekari).",
  alternates: { canonical: "/about" },
  openGraph: og("/about", `About ${NAME}`),
};

const openSource = [
  {
    name: "ifme",
    desc: "Mental health app for sharing experiences with friends and family.",
    href: "https://github.com/ifmeorg/ifme",
  },
  {
    name: "EBWiki",
    desc: "Database of police abuse cases against people of color.",
    href: "https://github.com/EBWiki/EBWiki",
  },
  {
    name: "twirp-elixir",
    desc: "Elixir implementation of the Twirp RPC framework.",
    href: "https://github.com/keathley/twirp-elixir",
  },
];

const education = [
  {
    school: "Bandung Institute of Technology (ITB)",
    degree: "Master of Business Administration (MBA), GPA 3.70",
    period: "2022–2024",
  },
  {
    school: "Widyatama University",
    degree: "Bachelor of Information Systems, Sarjana Komputer (S.Kom.), cum laude, GPA 3.72",
    period: "2017–2021",
  },
];

const skills =
  "Ruby, Ruby on Rails, Elixir, Phoenix, JavaScript, Node.js, React, SQL, PostgreSQL, MySQL, MongoDB, Redis, Kafka, RabbitMQ, AWS, Docker, CI/CD, Datadog, New Relic, Bash.";

const profileLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: abs("/about"),
  mainEntity: person,
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileLd) }}
      />

      <div className="intro">
        <h1>About</h1>
        <p>
          I&apos;m a senior software engineer based in Jakarta. Most of my work has been
          in fintech: lending at Kredivo, crypto trading at Stockbit, and
          accounting software at Mekari. The work I&apos;ve done most is
          connecting to outside partners (banks, merchants, exchanges) and
          making slow data jobs fast. I write the design doc first, then build
          it.
        </p>
        <p>
          I hold a bachelor&apos;s in information systems (S.Kom.) from Widyatama University and an MBA from ITB: six years of study, all of it while working full-time. The full history is below, or as
          a <a href="/resume.pdf">résumé (PDF)</a>.
        </p>
      </div>

      <section aria-labelledby="experience">
        <h2 id="experience">Experience</h2>
        <ul className="entries">
          {experiences.map((e) => (
            <li key={e.company} id={e.slug}>
              <span className="when">{e.period}</span>
              <div className="what">
                <span className="title">
                  {e.href ? <a href={e.href}>{e.company}</a> : e.company}
                </span>
                <span className="sub">
                  {e.role} · {e.type} · {e.stack}
                </span>
                <ul>
                  {e.description.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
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

      <section aria-labelledby="oss">
        <h2 id="oss">Open source contributions</h2>
        <ul className="entries">
          {openSource.map((o) => (
            <li key={o.name}>
              <span className="when">GitHub</span>
              <div className="what">
                <a href={o.href} className="title">
                  {o.name}
                </a>
                <span className="sub">{o.desc}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="education">
        <h2 id="education">Education</h2>
        <ul className="entries">
          {education.map((e) => (
            <li key={e.school}>
              <span className="when">{e.period}</span>
              <div className="what">
                <span className="title">{e.school}</span>
                <span className="sub">{e.degree}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="skills">
        <h2 id="skills">Tools I use</h2>
        <p className="muted">{skills}</p>
      </section>

      <section aria-labelledby="certs">
        <h2 id="certs">Certifications</h2>
        <ul className="entries">
          {certifications.map((c) => (
            <li key={c.href}>
              <span className="when">{c.year}</span>
              <div className="what">
                <a href={c.href}>{c.name}</a>{" "}
                <span className="muted">· {c.issuer}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="before">
        <h2 id="before">Before engineering</h2>
        <p>
          In {championship.date} my four-player team won {championship.event},
          a national {championship.game} tournament run by{" "}
          {championship.organizer}, while I was still in school. The prize was{" "}
          {championship.prize}.
        </p>
      </section>
    </>
  );
}
