"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Today" },
  { href: "/upcoming", label: "Upcoming" },
  { href: "/stats", label: "Stats" },
  { href: "/settings", label: "Settings" },
];

export function NavBar() {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 border-t border-surface-border bg-surface/95 backdrop-blur-sm">
      <div className="max-w-lg mx-auto flex">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${
              pathname === href ? "text-accent" : "text-gray-500 hover:text-gray-300"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
