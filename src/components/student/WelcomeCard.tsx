import { formatBand } from "@/lib/utils";
import type { BandSummary } from "@/types";

function Stat({ label, value }: { label: string; value: number | null }) {
  return (
    <p className="text-sm text-ink">
      <span className="font-semibold">{label}:</span> {formatBand(value)}
    </p>
  );
}

export function WelcomeCard({ name, date, bands }: { name: string; date: string; bands: BandSummary }) {
  return (
    <div className="card flex items-center justify-between gap-6 p-6">
      <div>
        <div className="flex items-baseline justify-between gap-6">
          <h2 className="font-display text-2xl font-bold text-ink">Welcome back, {name}</h2>
          <span className="whitespace-nowrap text-sm text-ink-muted">{date}</span>
        </div>

        <div className="mt-4 flex items-center gap-8">
          <div className="grid grid-cols-2 gap-x-8 gap-y-1">
            <Stat label="Reading" value={bands.reading} />
            <Stat label="Listening" value={bands.listening} />
            <Stat label="Speaking" value={bands.speaking} />
            <Stat label="Writing" value={bands.writing} />
          </div>

          {bands.overall !== null ? (
            <span className="font-display text-6xl font-bold leading-none text-ink">{formatBand(bands.overall)}</span>
          ) : (
            <span className="max-w-[8rem] text-xs text-ink-muted">
              Complete a Reading and a Listening test to unlock your overall band.
            </span>
          )}
        </div>
      </div>

      <a
        href="/student/practice"
        className="shrink-0 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-600"
      >
        Quick start
      </a>
    </div>
  );
}
