import { clsx, type ClassValue } from "clsx";

/** Tiny className joiner. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Format a band number the IELTS way: 6 -> "6.0", 6.5 -> "6.5". */
export function formatBand(band: number | null | undefined): string {
  if (band === null || band === undefined) return "—";
  return band.toFixed(1);
}
