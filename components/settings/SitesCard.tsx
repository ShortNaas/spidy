"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

interface Site {
  id: string;
  domain: string;
}

/** Lists the user's sites; deleting one asks for its domain to be typed back. */
export function SitesCard() {
  const router = useRouter();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null); // site id being deleted
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/sites")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data: { sites: Site[] }) => setSites(data.sites))
      .catch(() => setLoadError("Couldn't load your sites. Refresh the page to try again."));
  }, []);

  function startDelete(id: string) {
    setConfirming(id);
    setTyped("");
    setError(null);
  }

  async function handleDelete(e: React.FormEvent, site: Site) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/sites", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: site.id, confirmDomain: typed }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Couldn't delete this site. Try again.");
        return;
      }
      setSites((prev) => (prev ?? []).filter((s) => s.id !== site.id));
      setConfirming(null);
      router.refresh(); // the header's site switcher reads the list on the server
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card
      icon={<Globe className="w-5 h-5 text-muted" />}
      title="Your sites"
      subtitle="Deleting a site also deletes all of its analytics"
    >
      <div className="mt-2">
        {loadError && (
          <p role="alert" className="text-label text-danger">
            {loadError}
          </p>
        )}

        {!sites && !loadError && <Skeleton className="h-12 w-full rounded-xl" />}

        {sites?.length === 0 && (
          <p className="text-label text-muted">You haven&apos;t added any sites yet.</p>
        )}

        {sites && sites.length > 0 && (
          <ul className="divide-y divide-border">
            {sites.map((site) => (
              <li key={site.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-label text-white truncate">{site.domain}</p>
                    <p className="font-mono text-micro text-muted">{site.id}</p>
                  </div>
                  {confirming !== site.id && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => startDelete(site.id)}
                      aria-label={`Delete ${site.domain}`}
                      className="shrink-0 min-h-10 px-4"
                    >
                      Delete
                    </Button>
                  )}
                </div>

                {confirming === site.id && (
                  <form onSubmit={(e) => handleDelete(e, site)} className="space-y-3 mt-3">
                    <p className="text-label text-muted leading-relaxed">
                      This permanently deletes {site.domain} and every event collected for it. The
                      tracking snippet on that site will stop recording.
                    </p>
                    {error && (
                      <div
                        role="alert"
                        className="bg-danger/10 border border-danger/30 text-danger text-data px-3.5 py-2.5 rounded-xl font-mono leading-relaxed"
                      >
                        {error}
                      </div>
                    )}
                    <Input
                      id={`confirm-${site.id}`}
                      label={`Type ${site.domain} to confirm`}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      autoFocus
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                    />
                    <div className="flex items-center gap-2">
                      <Button type="submit" variant="danger" busy={busy}>
                        {busy ? "Deleting site..." : "Delete site"}
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => setConfirming(null)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
