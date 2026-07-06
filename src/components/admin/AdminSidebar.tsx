"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { adminNav } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { logout } from "@/app/student/actions";

export function AdminSidebar({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <aside className="card m-4 flex w-60 shrink-0 flex-col p-6">
      <div className="mb-1 font-display text-2xl font-bold text-primary">Ielts Pro</div>
      <p className="mb-8 text-xs font-semibold uppercase tracking-wide text-ink-muted">Admin panel</p>

      <nav className="flex flex-1 flex-col gap-1">
        {adminNav.map(({ label, href, icon: Icon }) => {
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

      <div className="mt-4 border-t border-canvas pt-4">
        <p className="mb-2 truncate text-sm font-semibold text-ink">{name}</p>
        <form action={logout}>
          <button className="flex items-center gap-2 text-sm text-ink-muted transition hover:text-primary">
            <LogOut size={16} /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
