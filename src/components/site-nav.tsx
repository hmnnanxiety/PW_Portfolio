"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  ["/", "Home"],
  ["/work", "Work"],
  ["/about", "About"],
] as const;
export function SiteNav() {
  const path = usePathname();
  return (
    <nav className="primary-nav" aria-label="Main navigation">
      {links.map(([href, label]) => {
        const current =
          href === path || (href === "/work" && path.startsWith("/work/"));
        return (
          <Link
            href={href}
            aria-current={current ? "page" : undefined}
            key={href}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
