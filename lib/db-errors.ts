/**
 * Name of the unique constraint a Postgres insert broke (code 23505), else null.
 * Inserting and catching this replaces check-then-insert, which two simultaneous requests can both pass.
 */
export function uniqueViolation(err: unknown): string | null {
  if (typeof err !== "object" || err === null) return null;
  const e = err as { code?: string; constraint?: string; message?: string };
  if (e.code !== "23505") return null;
  return e.constraint ?? e.message ?? "";
}
