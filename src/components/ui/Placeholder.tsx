import type { LucideIcon } from "lucide-react";

export function Placeholder({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description: string }) {
  return (
    <div className="card mx-2 grid min-h-[60vh] place-items-center p-10 text-center">
      <div>
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-active text-primary">
          <Icon size={26} />
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">{description}</p>
      </div>
    </div>
  );
}
