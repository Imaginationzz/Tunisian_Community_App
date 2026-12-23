import { Info } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function DemoBanner({ dict }: { dict: Dictionary }) {
  return (
    <div className="container" style={{ marginTop: "var(--space-4)" }}>
      <div className="alert alert-warning" role="status">
        <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          <strong>{dict.demoBanner.title}</strong> {dict.demoBanner.body}
        </div>
      </div>
    </div>
  );
}
