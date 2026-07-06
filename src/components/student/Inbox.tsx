import { Mail, CheckCircle2 } from "lucide-react";
import type { InboxItem } from "@/types";

export function Inbox({ items }: { items: InboxItem[] }) {
  return (
    <div className="card flex h-full flex-col p-5">
      <p className="font-display font-semibold text-ink">Inbox</p>

      {items.length === 0 ? (
        <p className="mt-4 text-sm text-ink-muted">No messages yet.</p>
      ) : (
        <ul className="mt-3 space-y-3 overflow-y-auto">
          {items.map((m) => (
            <li key={m.id} className="flex gap-3">
              <div className={`mt-0.5 shrink-0 ${m.isSystem ? "text-chart-green" : "text-primary"}`}>
                {m.isSystem ? <CheckCircle2 size={18} /> : <Mail size={18} />}
              </div>
              <div className="min-w-0">
                <p className={`truncate text-sm ${m.read ? "font-medium text-ink" : "font-semibold text-ink"}`}>{m.subject}</p>
                <p className="truncate text-xs text-ink-muted">{m.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
