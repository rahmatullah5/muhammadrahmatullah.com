/** @format */

import { EMAIL, GITHUB, LINKEDIN, NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="wrap site-foot">
      <span>
        © {new Date().getFullYear()} {NAME}, Jakarta
      </span>
      <ul className="links-inline">
        <li>
          <a href={`mailto:${EMAIL}`}>Email</a>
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
      </ul>
    </footer>
  );
}
