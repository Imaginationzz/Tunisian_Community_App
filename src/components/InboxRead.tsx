"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { markInboxRead } from "@/lib/engagement-actions";

export function InboxRead({ ids }: { ids: string[] }) {
  useEffect(() => {
    if (!ids.length) return;
    let pending = false;
    function opened(event?: Event) {
      if (pending || document.hidden || (event?.type !== "inbox-open" && location.hash !== "#inbox")) return;
      pending = true;
      void markInboxRead(ids).catch(() => {
        pending = false;
        console.warn("Could not mark inbox as read");
      });
    }
    opened();
    window.addEventListener("hashchange", opened);
    window.addEventListener("inbox-open", opened);
    document.addEventListener("visibilitychange", opened);
    return () => {
      window.removeEventListener("hashchange", opened);
      window.removeEventListener("inbox-open", opened);
      document.removeEventListener("visibilitychange", opened);
    };
  }, [ids]);
  return null;
}

export function InboxLink({ id, href, children }: { id?: string; href: string; children: string }) {
  const router = useRouter();
  return <Link href={href} onNavigate={event => {
    if (!id) return;
    event.preventDefault();
    void markInboxRead([id]).catch(() => console.warn("Could not mark notification as read"))
      .then(() => router.push(href));
  }}>{children}</Link>;
}
