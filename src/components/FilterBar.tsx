import Link from "next/link";
import { CATEGORIES, OTTAWA_AREAS } from "@/lib/constants";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import styles from "./FilterBar.module.css";

interface FilterBarProps {
  basePath: string;
  locale: Locale;
  dict: Dictionary;
  values: {
    q?: string;
    category?: string;
    area?: string;
    status?: string;
  };
}

export function FilterBar({ basePath, locale, dict, values }: FilterBarProps) {
  return (
    <form method="GET" action={basePath} className={styles.bar}>
      <input
        type="search"
        name="q"
        className="input"
        placeholder={dict.board.searchPlaceholder}
        defaultValue={values.q ?? ""}
      />

      <select
        name="category"
        className="select"
        defaultValue={values.category ?? "all"}
        aria-label={dict.board.categoryLabel}
      >
        <option value="all">{dict.board.allCategories}</option>
        {CATEGORIES.map((c) => (
          <option key={c.key} value={c.key}>
            {c[locale]}
          </option>
        ))}
      </select>

      <select
        name="area"
        className="select"
        defaultValue={values.area ?? "all"}
        aria-label={dict.board.areaLabel}
      >
        <option value="all">{dict.board.allAreas}</option>
        {OTTAWA_AREAS.map((a) => (
          <option key={a.key} value={a.key}>
            {a[locale]}
          </option>
        ))}
      </select>

      <select
        name="status"
        className="select"
        defaultValue={values.status ?? "all"}
        aria-label={dict.board.allStatuses}
      >
        <option value="all">{dict.board.allStatuses}</option>
        <option value="available">{dict.board.statusAvailable}</option>
        <option value="reserved">{{ar:"محجوز", en:"Reserved", fr:"Réservé"}[locale]}</option>
        <option value="completed">{dict.board.statusCompleted}</option>
      </select>

      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary">
          {dict.board.applyFilter}
        </button>
        {(values.q || values.category !== "all" || values.area !== "all" || values.status !== "all") &&
          (values.q || values.category || values.area || values.status) && (
            <Link href={basePath} className="btn btn-ghost">
              {dict.board.resetFilter}
            </Link>
          )}
      </div>
    </form>
  );
}
