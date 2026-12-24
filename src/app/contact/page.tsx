/** @format */

import type { Metadata } from "next";
import Link from "next/link";
import { EMAIL, LINKEDIN, NAME, og } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Muhammad Rahmatullah about freelance projects or job offers: email, LinkedIn, WhatsApp or Telegram. Based in Jakarta (UTC+7).",
  alternates: { canonical: "/contact" },
  openGraph: og("/contact", `Contact ${NAME}`),
};

const channels = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { label: "LinkedIn", value: "in/mrahmatullah", href: LINKEDIN },
  { label: "WhatsApp / phone", value: "+62 895 0128 9411", href: "https://wa.me/6289501289411" },
  { label: "Telegram", value: "@Rahmatullah5", href: "https://t.me/Rahmatullah5" },
];

export default function Contact() {
  return (
    <>
      <div className="intro">
        <h1>Contact</h1>
        <p>
          Email is the best way to reach me. I&apos;m in Jakarta, UTC+7.
          For projects and job offers, <Link href="/hire">the hire page</Link>{" "}
          lists what I do and what to send.
        </p>
      </div>

      <section style={{ marginTop: 32 }}>
        <ul className="entries">
          {channels.map((c) => (
            <li key={c.label}>
              <span className="when">{c.label}</span>
              <div className="what">
                <a href={c.href}>{c.value}</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
