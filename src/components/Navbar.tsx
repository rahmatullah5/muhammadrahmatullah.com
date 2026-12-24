/** @format */

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAME } from "@/lib/site";

const links = [
  { href: "/blog", label: "Writing" },
  { href: "/about", label: "About" },
  { href: "/hire", label: "Hire me" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="wrap site-head">
      <Link href="/" className="site-name">
        {NAME}
      </Link>
      <nav className="site-nav" aria-label="Main">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={pathname.startsWith(l.href) ? "page" : undefined}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
