import { prisma } from "@/lib/prisma";
import { createGroup } from "@/app/admin/actions";

export default async function GroupsPage() {
  const groups = await prisma.group.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { members: true, assignments: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-ink">Groups</h1>

      <form action={createGroup} className="card flex items-end gap-3 p-5">
        <label className="flex-1">
          <span className="mb-1 block text-xs font-semibold text-ink-muted">Group name</span>
          <input name="name" required className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none" />
        </label>
        <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">Create group</button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => (
          <div key={g.id} className="card p-5">
            <p className="font-display font-semibold text-ink">{g.name}</p>
            <p className="mt-1 text-sm text-ink-muted">
              {g._count.members} students · {g._count.assignments} tests
            </p>
          </div>
        ))}
        {groups.length === 0 ? <p className="text-sm text-ink-muted">No groups yet.</p> : null}
      </div>
    </div>
  );
}
