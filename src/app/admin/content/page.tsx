import { prisma } from "@/lib/prisma";
import { uploadTest } from "@/app/admin/actions";

export default async function ContentPage() {
  const [groups, tests] = await Promise.all([
    prisma.group.findMany({ orderBy: { name: "asc" } }),
    prisma.practiceTest.findMany({
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { assignments: true } } },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-ink">Content</h1>

      <form action={uploadTest} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1 block text-xs font-semibold text-ink-muted">Title</span>
            <input name="title" required className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none" />
          </label>
          <label>
            <span className="mb-1 block text-xs font-semibold text-ink-muted">Skill</span>
            <select name="skill" className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none">
              <option value="READING">Reading</option>
              <option value="LISTENING">Listening</option>
              <option value="WRITING">Writing</option>
              <option value="SPEAKING">Speaking</option>
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-ink-muted">HTML (Reading/Listening) — runs in a sandboxed frame</span>
          <textarea
            name="htmlContent"
            rows={6}
            placeholder="<form>…inputs with name attributes…<button data-submit-test>Submit</button></form>"
            className="w-full rounded-lg border border-canvas px-3 py-2 font-mono text-xs focus:border-primary focus:outline-none"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="mb-1 block text-xs font-semibold text-ink-muted">Answer key (JSON)</span>
            <textarea
              name="answerKey"
              rows={3}
              placeholder={'{ "q1": "B", "q2": ["true"] }'}
              className="w-full rounded-lg border border-canvas px-3 py-2 font-mono text-xs focus:border-primary focus:outline-none"
            />
          </label>
          <label>
            <span className="mb-1 block text-xs font-semibold text-ink-muted">Prompt (Writing/Speaking)</span>
            <textarea name="promptText" rows={3} className="w-full rounded-lg border border-canvas px-3 py-2 text-sm focus:border-primary focus:outline-none" />
          </label>
        </div>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-ink-muted">Assign to groups (visible only to these)</legend>
          <div className="flex flex-wrap gap-3">
            {groups.map((g) => (
              <label key={g.id} className="flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-sm">
                <input type="checkbox" name="groupIds" value={g.id} />
                {g.name}
              </label>
            ))}
            {groups.length === 0 ? <span className="text-sm text-ink-muted">Create a group first.</span> : null}
          </div>
        </fieldset>

        <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">Upload test</button>
      </form>

      <div className="card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-canvas/60 text-xs uppercase text-ink-muted">
            <tr>
              <th className="px-5 py-3">Title</th>
              <th className="px-5 py-3">Skill</th>
              <th className="px-5 py-3">Groups</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-canvas">
            {tests.map((t) => (
              <tr key={t.id}>
                <td className="px-5 py-3 font-medium text-ink">{t.title}</td>
                <td className="px-5 py-3 text-ink-muted">{t.skill.toLowerCase()}</td>
                <td className="px-5 py-3 text-ink-muted">{t._count.assignments}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
