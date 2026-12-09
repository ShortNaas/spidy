"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Wordmark } from "@/components/ui/Wordmark";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Settings, LogOut, Code, Plus, ChevronDown } from "lucide-react";
import { EmbedSnippetModal } from "@/components/dashboard/EmbedSnippetModal";

export interface HeaderProps {
  currentSiteId?: string;
  sites?: Array<{ id: string; domain: string }>;
  isDemo?: boolean;
}

const DATE_PRESETS = [
  { id: "24h", label: "24h" },
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" }, // = raw-event retention (lib/rollup.ts); past it, KPIs and charts disagreed
];

export function Header({ currentSiteId = "", sites = [], isDemo = false }: HeaderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const codeBtnRef = React.useRef<HTMLButtonElement>(null);

  const currentRange = searchParams.get("range") || "7d";
  const currentCountry = searchParams.get("country");
  const currentPath = searchParams.get("path");
  const currentReferrer = searchParams.get("referrer");

  function updateQuery(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === null) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`?${params.toString()}`);
  }

  function handleSiteChange(siteId: string) {
    if (siteId === "new") {
      router.push("/dashboard/sites/new");
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    router.push(`/dashboard/sites/${siteId}?${params.toString()}`);
  }

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network errors on logout
    }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full load drops the signed-out user's cached pages and form state
    window.location.assign("/login");
  }

  return (
    <header className="border-b border-border bg-surface/80 backdrop-blur-md sticky top-0 z-40 transition-colors duration-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 md:py-0 md:h-[72px] flex flex-wrap md:flex-nowrap items-center justify-between gap-x-4 gap-y-3">
        {/* Left: Wordmark & Site Switcher */}
        <div className="flex items-center gap-4 min-w-0">
          <Wordmark href={isDemo ? "/demo" : "/dashboard"} />

          {isDemo ? (
            <span className="hidden sm:inline-flex items-center px-3 py-1 rounded-full bg-raised border border-border text-data font-mono text-muted">
              demo.spidy.dev
            </span>
          ) : (
            sites.length > 0 && (
              <div className="relative block">
                <select
                  value={currentSiteId}
                  onChange={(e) => handleSiteChange(e.target.value)}
                  className="bg-raised border border-border hover:border-border-hover rounded-full px-2.5 sm:px-3.5 py-1.5 text-micro sm:text-data font-mono text-white outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-canvas cursor-pointer appearance-none pr-7 sm:pr-8 max-w-[110px] sm:max-w-none truncate transition-colors duration-150"
                  aria-label="Select active site"
                >
                  {sites.map((s) => (
                    <option key={s.id} value={s.id} className="bg-surface text-white">
                      {s.domain}
                    </option>
                  ))}
                  <option value="new" className="bg-surface text-accent">
                    + Add site...
                  </option>
                </select>
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted">
                  <ChevronDown className="w-3.5 h-3.5" />
                </span>
              </div>
            )
          )}
        </div>

        {/* Center: Range Presets Tabs (own row below md) */}
        <div className="order-last md:order-none w-full md:w-auto flex justify-center">
          <Tabs
            tabs={DATE_PRESETS}
            activeTab={currentRange}
            onChange={(val) => updateQuery("range", val)}
            label="Date range"
          />
        </div>

        {/* Right: 40px Circle Buttons (Embed, Settings, Logout) */}
        <div className="flex items-center gap-2">
          {!isDemo && currentSiteId && (
            <Button
              ref={codeBtnRef}
              variant="icon"
              onClick={() => setShowEmbedModal(true)}
              title="Embed Tracker"
              aria-label="Embed tracker script"
            >
              <Code size={16} />
            </Button>
          )}

          {!isDemo && (
            <>
              <Button
                variant="icon"
                href="/dashboard/sites/new"
                title="Add New Site"
                aria-label="Add new site"
                className="hidden md:inline-flex"
              >
                <Plus size={16} />
              </Button>

              <Button
                variant="icon"
                href="/dashboard/settings"
                title="Account Settings"
                aria-label="Settings"
                className="hidden md:inline-flex"
              >
                <Settings size={16} />
              </Button>

              <Button variant="icon" onClick={handleLogout} title="Log out" aria-label="Log out">
                <LogOut size={16} />
              </Button>
            </>
          )}

          {isDemo && (
            <Button variant="primary" size="sm" href="/register">
              Get started
            </Button>
          )}
        </div>
      </div>

      {/* Active filters pill bar */}
      {(currentCountry || currentPath || currentReferrer) && (
        <div className="bg-raised/40 border-t border-border px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center gap-2 text-data font-sans">
          <span className="text-muted">Active Filters:</span>
          {currentCountry && (
            <Chip
              variant="active"
              onRemove={() => updateQuery("country", null)}
              removeLabel={`Remove country filter: ${currentCountry}`}
            >
              Country: {currentCountry}
            </Chip>
          )}
          {currentPath && (
            <Chip
              variant="accent"
              onRemove={() => updateQuery("path", null)}
              removeLabel={`Remove path filter: ${currentPath}`}
            >
              Path: {currentPath}
            </Chip>
          )}
          {currentReferrer && (
            <Chip
              variant="positive"
              onRemove={() => updateQuery("referrer", null)}
              removeLabel={`Remove referrer filter: ${currentReferrer}`}
            >
              Referrer: {currentReferrer}
            </Chip>
          )}
        </div>
      )}

      {/* Embed script modal */}
      {!isDemo && currentSiteId && (
        <EmbedSnippetModal
          isOpen={showEmbedModal}
          onClose={() => setShowEmbedModal(false)}
          siteId={currentSiteId}
          triggerRef={codeBtnRef}
        />
      )}
    </header>
  );
}
