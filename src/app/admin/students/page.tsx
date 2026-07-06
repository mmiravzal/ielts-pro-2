import { prisma } from "@/lib/prisma";
import { createStudent } from "@/app/admin/actions";
import { formatBand } from "@/lib/utils";

export default async function StudentsPage() {
  const [students, groups] = await Promise.all([
    prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      include: { group: { select: { name: true } } },
    }),
    prisma.group.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-ink">Students</h1>

      {/* Create student — Personal ID is generated automatically. */}
      <form action={createStudent} className="card flex flex-wrap items-end gap-3 p-5">
        <label className="flex-1">
          <span className="mb-1 block text-xs font-semibold text-ink-muted">Full name</span>
          <input name="fullName" required className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none" />
        </label>
        <label className="flex-1">
          <span className="mb-1 block text-xs font-semibold text-ink-muted">Group</span>
          <select name="groupId" className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none">
            <option value="">Unassigned</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">Create student</button>
      </form>

      {/* Roster */}
      <div className="card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-canvas/60 text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-5 py-3">Name</th>
              <th className="px-5 py-3">Personal ID</th>
              <th className="px-5 py-3">Group</th>
              <th className="px-5 py-3">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-canvas">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="px-5 py-3 font-medium text-ink">{s.fullName}</td>
                <td className="px-5 py-3 font-mono text-xs text-primary">{s.personalId}</td>
                <td className="px-5 py-3 text-ink-muted">{s.group?.name ?? "—"}</td>
                <td className="px-5 py-3 text-ink-muted">{formatBand(s.targetBand)}</td>
              </tr>
            ))}
            {students.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-ink-muted">
                  No students yet. Create one above.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
