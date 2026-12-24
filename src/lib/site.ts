/** @format */

/** Canonical origin. The apex domain redirects here, so every URL we publish uses www. */
export const SITE_URL = "https://www.muhammadrahmatullah.com";

export const NAME = "Muhammad Rahmatullah";
export const ROLE = "Senior Software Engineer";
/** Academic titles, Indonesian style: S.Kom. (Widyatama, 2021), MBA (ITB, 2024). */
export const TITLES = "S.Kom., MBA";
export const FULL_NAME = `${NAME}, ${TITLES}`;
export const EMAIL = "hei.rahmatullah@gmail.com";

export const GITHUB = "https://github.com/rahmatullah5";
export const LINKEDIN = "https://www.linkedin.com/in/mrahmatullah/";

export const DESCRIPTION =
  "Muhammad Rahmatullah is a senior backend engineer in Jakarta (Kredivo, ex-Stockbit), available for freelance and remote work in Rails, Elixir and Node.js.";

export const abs = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;

export const person = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: NAME,
  honorificSuffix: TITLES,
  url: SITE_URL,
  email: `mailto:${EMAIL}`,
  jobTitle: ROLE,
  hasOccupation: {
    "@type": "Occupation",
    name: "Backend Software Engineer",
    occupationLocation: { "@type": "Country", name: "Indonesia" },
    skills: "Ruby on Rails, Elixir, Phoenix, Node.js, PostgreSQL, MySQL, Kafka",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "Freelance and job inquiries",
    email: EMAIL,
    url: `${SITE_URL}/hire`,
    availableLanguage: ["English", "Indonesian"],
  },
  description: DESCRIPTION,
  worksFor: [
    { "@type": "Organization", name: "Kredivo", url: "https://kredivo.com/" },
    { "@type": "Organization", "@id": "https://www.duonout.com/#organization", name: "Duonout", url: "https://www.duonout.com/" },
  ],
  homeLocation: {
    "@type": "Place",
    address: { "@type": "PostalAddress", addressLocality: "Jakarta", addressCountry: "ID" },
  },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Bandung Institute of Technology" },
    { "@type": "CollegeOrUniversity", name: "Widyatama University" },
  ],
  knowsAbout: [
    "Ruby on Rails",
    "Elixir",
    "Phoenix",
    "Node.js",
    "PostgreSQL",
    "MySQL",
    "Apache Kafka",
    "ETL pipelines",
    "Lending systems",
    "Backend engineering",
  ],
  // Same person elsewhere: profiles plus his founder page on the Duonout site.
  sameAs: [GITHUB, LINKEDIN, "https://www.duonout.com/about/rahmatullah"],
} as const;

/** Open Graph block for a page. Child routes replace the parent's whole
 *  openGraph object, so every page passes through here to keep the image. */
export const og = (url: string, title: string, extra: Record<string, unknown> = {}) => ({
  url,
  title,
  siteName: NAME,
  locale: "en_US",
  type: "website" as const,
  images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${NAME}, ${ROLE}` }],
  ...extra,
});
