/** @format */

export type Experience = {
  company: string;
  slug: string;
  href?: string;
  role: string;
  period: string;
  type: string;
  stack: string;
  /** One line for the homepage. */
  summary: string;
  description: string[];
};

export const experiences: Experience[] = [
  {
    company: "Kredivo",
    summary: "Lending partner integrations, loan operations tooling, data pipelines.",
    slug: "kredivo",
    stack: "Node.js · React · MySQL · ETL",
    href: "https://kredivo.com/",
    role: "Senior Software Engineer",
    period: "Dec 2023 – Present",
    type: "Jakarta, Full-time",
    description: [
      "Led the end-to-end integration of a digital bank as a new lending partner: disbursement, repayment, cancellation and reconciliation, built with no existing template.",
      "Led the optimization of the data ingestion process, reducing execution time from 10 minutes to 20 seconds.",
      "Cut the internal tool's build size by up to 50% and its Bitbucket pipeline from 30 minutes to 15 minutes.",
      "Developed and maintained internal tools for loan disbursement, repayment, and cancellation using Node.js, React.js, and MySQL.",
      "Mentored a new engineer through a structured 90-day onboarding program with domain knowledge, technical guidance, and cross-functional support.",
      "Awarded the Engineering Excellence Award for consistently delivering high-quality engineering work.",
    ],
  },
  {
    company: "Duonout",
    summary: "Two-person engineering studio: CTO-as-a-service, system architecture, product builds.",
    slug: "duonout",
    stack: "Architecture · Backend · Product",
    href: "https://www.duonout.com/",
    role: "Co-founder",
    period: "Dec 2022 – Present",
    type: "Indonesia, Alongside full-time work",
    description: [
      "Run Duonout with Fajar Saputro Juliantoro: I lead backend and architecture; Fajar leads frontend.",
      "Services: CTO-as-a-service, system architecture design, full-stack product development and legacy system refactors for startups and growing businesses.",
      "Built and run the studio's own products, including Ranks (a sports session scorer) and an internal sales CRM.",
    ],
  },
  {
    company: "Stockbit",
    summary: "Crypto market data streaming in Elixir and Kafka, about 1M trades a month.",
    slug: "stockbit",
    stack: "Elixir · Phoenix · Kafka · PostgreSQL",
    href: "https://stockbit.com/",
    role: "Senior Software Engineer",
    period: "Dec 2021 – Dec 2023",
    type: "Remote, Full-time",
    description: [
      "Led the team building an invitation code service for the first 1,000 users of crypto.stockbit.com (AWS EB, Elixir, Phoenix, Docker, PostgreSQL).",
      "Built a real-time crypto market data aggregator and streaming service processing 1 million monthly trades (Kafka, ZeroMQ, Elixir, Phoenix, Redis, PostgreSQL time-series).",
      "Owned RFCs and technical documentation, including API contracts and high-level diagrams.",
      "Implemented GitLab CI pipelines for every service to automate tests, audits, and Docker image builds.",
    ],
  },
  {
    company: "Mekari",
    summary: "11 bank and merchant integration services for jurnal.id.",
    slug: "mekari",
    stack: "Rails · Java · AWS Lambda · RabbitMQ",
    href: "https://mekari.com/",
    role: "Software Engineer 2",
    period: "June 2020 – Dec 2021",
    type: "Remote, Full-time",
    description: [
      "Developed 11 microservices integrating bank partner and merchant APIs for jurnal.id (AWS Lambda, Rails, Java, MySQL, MongoDB, RabbitMQ).",
      "Built internal system management and monitoring tools that reduced customer issues by 80%.",
      "Won third place in the internal hackathon with an e-signature application built in Ruby on Rails.",
    ],
  },
  {
    company: "Clapping Ape",
    summary: "Microservices and the customer site for a large Indonesian insurer.",
    slug: "clapping-ape",
    stack: "Rails · PHP · MySQL · Redis",
    href: "https://www.clappingape.com/",
    role: "Backend Engineer",
    period: "July 2019 – Mar 2020",
    type: "Bandung, Full-time",
    description: [
      "Developed microservices and maintained the customer site of one of Indonesia's largest insurance providers (Heroku, AWS, Rails, MySQL, Redis).",
      "Designed and built several Ruby on Rails and PHP applications on my own.",
    ],
  },
  {
    company: "41 Studio",
    summary: "Rails backends, including a video API refactor that halved running costs.",
    slug: "41-studio",
    stack: "Rails · AWS · Redis",
    role: "Ruby on Rails Engineer",
    period: "Jun 2017 – July 2019",
    type: "Cimahi, Full-time",
    description: [
      "Refactored an online video service backend API, reducing overhead costs by 50% (AWS, Elastic Transcoder, Firebase Cloud Messaging, Rails, Redis).",
    ],
  },
];

export type Talk = {
  slug: string;
  title: string;
  /** ISO date (first day for multi-day events), taken from the poster or certificate. */
  date?: string;
  when: string;
  event: string;
  summary: string;
  points?: string[];
  link?: { label: string; href: string };
};

export const talks: Talk[] = [
  {
    slug: "ai-engineers-digital-innovation",
    title: "Big Data, Smart Solutions: AI Engineers as Digital Innovation Architects",
    date: "2025-09-11",
    when: "11 September 2025",
    event: "IDEAS 2025 national seminar, HIMASIFO, UPN Veteran Jakarta",
    summary: "Guest speaker for Kredivo at a seminar run by the university's information systems students.",
    link: {
      label: "Speaker certificate",
      href: "https://drive.google.com/file/d/1SwL81IlnRy8ZsjDxQJNfekKEDUvbDCTn/view?usp=sharing",
    },
  },
  {
    slug: "mysql-and-database",
    title: "MySQL and Database",
    date: "2023-01-23",
    when: "23–27 January 2023",
    event: "Digital Skill Fair 11.0: Back-End Web Dev, dibimbing.id",
    summary:
      "Guest speaker for Stockbit in a free online series for people starting in back-end development. The series also covered web development basics and JavaScript.",
    link: {
      label: "Event poster",
      href: "https://drive.google.com/file/d/1oHBUmL7ONeL2lpHR0dqjnn-DabuwD02l/view?usp=sharing",
    },
  },
  {
    slug: "implementation-of-coding-principles",
    title: "Implementation of Coding Principles",
    date: "2022-02-17",
    when: "17 February 2022",
    event: "Exabytes Developer Club, online",
    summary: "Guest speaker for Stockbit in a one-hour session for the developer community.",
    link: {
      label: "Event poster",
      href: "https://drive.google.com/file/d/1fv7ts4lmPY7maqI1wZg58MPb31lmyaFx/view?usp=sharing",
    },
  },
  {
    slug: "man-in-the-middle-attacks",
    title: "Man in the Middle: Mitigation and Prevention",
    date: "2022-01-31",
    when: "31 January 2022",
    event: "StockBibit Engineer Class, Stockbit and Bibit, online",
    summary: "An internal engineering class on how man-in-the-middle attacks work and how to stop them.",
    points: [
      "The fundamentals of a man-in-the-middle attack",
      "Why these attacks are dangerous",
      "How to mitigate and prevent them",
    ],
    link: {
      label: "Event poster",
      href: "https://drive.google.com/file/d/1aMDppjmW4_RxJKkYq8B2loFpcWUdGGWe/view?usp=sharing",
    },
  },
  {
    slug: "software-engineer-recruitment-startups",
    title: "How to Pass the Recruitment Process as a Software Engineer in Start-Ups",
    date: "2021-09-28",
    when: "28 September 2021",
    event: "Glints Academy",
    summary: "Guest speaker on getting hired as a software engineer at a start-up.",
    link: {
      label: "Speaker certificate",
      href: "https://drive.google.com/file/d/1hvPhPv7u25FCX8VwEPbnK8blpAFj6SbN/view?usp=sharing",
    },
  },
  {
    slug: "restful-json-api-rails-heroku",
    title: "Build Your First RESTful JSON API With Rails and Deploy It to Heroku",
    date: "2021-06-25",
    when: "25 June 2021",
    event: "Exabytes Developer Club, online",
    summary: "Guest speaker for Mekari in a live session on building a JSON API in Ruby on Rails and putting it online.",
    link: {
      label: "Event poster",
      href: "https://drive.google.com/file/d/1CsYOWz-gsy56ErOZEj3qN_IYcnnNiQ8n/view?usp=sharing",
    },
  },
];

export const mentoring = [
  {
    when: "2025",
    title: "Engineering buddy at Kredivo",
    summary: "Supported a new engineer through a 90-day onboarding.",
    href: "/blog/engineering-buddy-2025",
  },
  {
    when: "2021",
    title: "Industrial trainer and software engineering mentor at Glints",
    summary: "Mentored 30 people in a program of the Ministry of Education of Indonesia.",
  },
];

export const certifications = [
  {
    name: "Go: The Complete Developer's Guide",
    issuer: "Udemy",
    year: "2022",
    href: "https://www.udemy.com/certificate/UC-72ed1670-7279-4081-99b4-0b91f8fb7df0/",
  },
  {
    name: "The Complete Elixir and Phoenix Bootcamp",
    issuer: "Udemy",
    year: "2021",
    href: "https://www.udemy.com/certificate/UC-6308ea71-7cd5-4c90-903f-c7cf49f4ed92/",
  },
  {
    name: "Elixir and Phoenix: Real World Functional Programming",
    issuer: "Udemy",
    year: "2021",
    href: "https://www.udemy.com/certificate/UC-9ea703e1-a418-4628-b90b-363a6bb527ff/",
  },
  {
    name: "Intermediate REST API",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/5b16f2fd017f",
  },
  {
    name: "Intermediate SQL",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/cac48d534ec9",
  },
  {
    name: "Basic SQL",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/147a1c7215fe",
  },
  {
    name: "Intermediate Problem Solving",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/1299660001f6",
  },
  {
    name: "Basic Problem Solving",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/e2fe9c34db3f",
  },
  {
    name: "Intermediate Ruby",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/3fdf1cdfdf27",
  },
  {
    name: "Basic Ruby",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/68285779e01a",
  },
  {
    name: "Basic JavaScript",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/29127d26366e",
  },
  {
    name: "Basic Java",
    issuer: "HackerRank",
    year: "2020",
    href: "https://www.hackerrank.com/certificates/38c9dd02a41f",
  },
];

/** Pre-career: national esports title, won while still in school. */
export const championship = {
  year: "2012",
  date: "Feb 2012",
  game: "WolfTeam",
  event: "Softnyx Ultimate (Liga Pride) 2012",
  organizer: "PT Softnyxgames Indonesia",
  place: "1st place — national champion",
  prize: "Rp 40.000.000",
  team: "4-player squad",
  // Drop the scans into /public with these names and they appear on the site.
  certificate: "/championship-2012-certificate.jpg",
  photo: "/championship-2012-team.jpg",
};
