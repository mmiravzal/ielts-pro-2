import { Search, Settings, Bell, User } from "lucide-react";

export function TopBar({ name, subtitle }: { name: string; subtitle?: string }) {
  return (
    <header className="flex items-center gap-4 px-2 py-4">
      <div className="relative flex-1">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          placeholder="Search"
          className="w-full rounded-full bg-white py-3 pl-11 pr-4 text-sm shadow-card placeholder:text-ink-muted focus:outline-none"
        />
      </div>

      <button className="grid h-11 w-11 place-items-center rounded-full bg-white text-primary shadow-card" aria-label="Settings">
        <Settings size={18} />
      </button>
      <button className="grid h-11 w-11 place-items-center rounded-full bg-white text-primary shadow-card" aria-label="Notifications">
        <Bell size={18} />
      </button>

      <div className="flex items-center gap-3 pl-2">
        <div className="text-right">
          <p className="text-sm font-semibold text-ink">{name}</p>
          {subtitle ? <p className="text-xs text-ink-muted">{subtitle}</p> : null}
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink-muted shadow-card">
          <User size={18} />
        </div>
      </div>
    </header>
  );
}
