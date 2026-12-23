"use client";

import { useRouter } from "next/navigation";
import { Check, Clock, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import type { ListingStatus } from "@/lib/constants";
import type { Dictionary } from "@/lib/i18n/dictionaries";

interface ListingOwnerActionsProps {
  id: string;
  currentStatus: ListingStatus;
  redirectAfterDelete: string;
  dict: Dictionary;
}

export function ListingOwnerActions({
  id,
  currentStatus,
  redirectAfterDelete,
  dict,
}: ListingOwnerActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function updateStatus(status: ListingStatus) {
    setBusy(true);
    try {
      const res = await fetch(`/api/listings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm(dict.board.confirmDelete)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/listings/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push(redirectAfterDelete);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
      {currentStatus !== "completed" && (
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={busy}
          onClick={() => updateStatus("completed")}
        >
          <Check size={14} />
          <span>{dict.board.markCompleted}</span>
        </button>
      )}
      {currentStatus === "available" && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={() => updateStatus("reserved")}
        >
          <Clock size={14} />
          <span>{dict.board.markReserved}</span>
        </button>
      )}
      {currentStatus !== "available" && (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={busy}
          onClick={() => updateStatus("available")}
        >
          <RotateCcw size={14} />
          <span>{dict.board.markAvailable}</span>
        </button>
      )}
      <button
        type="button"
        className="btn btn-danger btn-sm"
        disabled={busy}
        onClick={handleDelete}
      >
        <Trash2 size={14} />
        <span>{dict.board.deleteBtn}</span>
      </button>
    </div>
  );
}

interface EventOwnerActionsProps {
  id: string;
  redirectAfterDelete: string;
  dict: Dictionary;
}

export function EventOwnerActions({
  id,
  redirectAfterDelete,
  dict,
}: EventOwnerActionsProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!window.confirm(dict.board.confirmDelete)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/events/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push(redirectAfterDelete);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className="btn btn-danger btn-sm"
      disabled={busy}
      onClick={handleDelete}
    >
      <Trash2 size={14} />
      <span>{dict.board.deleteBtn}</span>
    </button>
  );
}
