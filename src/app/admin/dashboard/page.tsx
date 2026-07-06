import Link from "next/link";
import { Users, UsersRound, Upload, PenSquare } from "lucide-react";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  const [students, groups, tests, pending] = await Promise.all([
    prisma.user.count({ where: { role: "STUDENT" } }),
    prisma.group.count(),
    prisma.practiceTest.count(),
    prisma.submission.count({ where: { status: "PENDING_REVIEW" } }),
  ]);

  const stats = [
    { label: "Students", value: students, href: "/admin/students", icon: Users },
    { label: "Groups", value: groups, href: "/admin/groups", icon: UsersRound },
    { label: "Tests", value: tests, href: "/admin/content", icon: Upload },
    { label: "Awaiting grading", value: pending, href: "/admin/grading", icon: PenSquare },
  ];

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-ink">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, href, icon: Icon }) => (
          <Link key={label} href={href} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-active text-primary">
              <Icon size={20} />
            </div>
            <p className="font-display text-3xl font-bold text-ink">{value}</p>
            <p className="text-sm text-ink-muted">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
