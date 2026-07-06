"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { studentNav } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function StudentSidebar() {
  const pathname = usePathname();

  return (
    <aside className="card m-4 flex w-60 shrink-0 flex-col p-6">
      <Link href="/student/dashboard" className="mb-10 font-display text-2xl font-bold text-primary">
        Ielts Pro
      </Link>

      <nav className="flex flex-col gap-1">
        {studentNav.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                active ? "bg-active text-primary" : "text-primary/70 hover:bg-active/40 hover:text-primary"
              )}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
