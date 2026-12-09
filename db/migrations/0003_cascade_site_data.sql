-- Deleting a site (or its owner) removes its events and daily_stats in the same statement,
-- so a pageview landing mid-delete can no longer block account deletion.
ALTER TABLE events
  DROP CONSTRAINT IF EXISTS events_site_id_fkey,
  ADD CONSTRAINT events_site_id_fkey FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE;

ALTER TABLE daily_stats
  DROP CONSTRAINT IF EXISTS daily_stats_site_id_fkey,
  ADD CONSTRAINT daily_stats_site_id_fkey FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE;
