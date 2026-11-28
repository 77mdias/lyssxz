"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/biblioteca", label: "Biblioteca" },
  { href: "/conta", label: "Conta" },
];

export function AppNav() {
  const path = usePathname();
  return (
    <nav aria-label="Principal">
      <ul className="flex gap-row">
        {LINKS.map(({ href, label }) => {
          const here = path === href || path.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={here ? "page" : undefined}
                className={`inline-flex min-h-11 items-center ${here ? "text-text" : "text-text-muted hover:text-text"}`}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
