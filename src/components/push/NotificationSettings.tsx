"use client";

import { useEffect, useState } from "react";

type PushRole = "reminder" | "activity";

const ROLE_LABEL: Record<PushRole, string> = {
  reminder: "Θέλω υπενθυμίσεις",
  activity: "Θέλω να ξέρω πότε κάνει κάτι",
};

/** Local-only, per-device flags - deliberately NOT going through
 * src/lib/storage.ts, since that mirrors to the shared server store and
 * these opt-ins must stay independent per device (her phone and his phone
 * can pick different roles), not sync to each other. */
const localKey = (role: PushRole) => `push-role-${role}`;

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i++) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

type Support = "checking" | "unsupported" | "ios-needs-home-screen" | "ready";

/** `roles` controls which toggle(s) render - the Home page only ever shows
 * "reminder" (meant for her), since "activity" (pings when she does
 * something) is deliberately not something she should stumble across on a
 * shared page. The "activity" toggle only exists on the unlinked
 * src/app/notify-me/page.tsx route - see that file for why. */
export function NotificationSettings({ roles: visibleRoles = ["reminder"] }: { roles?: PushRole[] }) {
  const [support, setSupport] = useState<Support>("checking");
  const [roles, setRoles] = useState<Record<PushRole, boolean>>({ reminder: false, activity: false });
  const [busy, setBusy] = useState<PushRole | null>(null);

  useEffect(() => {
    async function init() {
      const hasPushApi = "serviceWorker" in navigator && "PushManager" in window;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      const isStandalone = window.matchMedia("(display-mode: standalone)").matches;

      // Unconfigured (no VAPID key deployed yet) degrades the same as every
      // other optional feature here - the card just doesn't render.
      if (!hasPushApi || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY) {
        setSupport("unsupported");
        return;
      }
      // iOS Safari only supports Web Push for a site added to the Home
      // Screen - the permission prompt silently fails otherwise, so this
      // has to be caught before ever trying, not after.
      if (isIOS && !isStandalone) {
        setSupport("ios-needs-home-screen");
        return;
      }

      await navigator.serviceWorker.register("/sw.js");
      setRoles({
        reminder: localStorage.getItem(localKey("reminder")) === "1",
        activity: localStorage.getItem(localKey("activity")) === "1",
      });
      setSupport("ready");
    }
    init().catch(() => setSupport("unsupported"));
  }, []);

  async function enableRole(role: PushRole) {
    setBusy(role);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") return;

      const registration = await navigator.serviceWorker.ready;
      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey) return;
      const subscription =
        (await registration.pushManager.getSubscription()) ??
        (await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
        }));

      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: subscription.toJSON(), role }),
      });
      localStorage.setItem(localKey(role), "1");
      setRoles((r) => ({ ...r, [role]: true }));
    } finally {
      setBusy(null);
    }
  }

  async function disableRole(role: PushRole) {
    setBusy(role);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subscription: subscription.toJSON(), role }),
        });
      }
      localStorage.removeItem(localKey(role));
      setRoles((r) => ({ ...r, [role]: false }));
    } finally {
      setBusy(null);
    }
  }

  function toggle(role: PushRole) {
    if (roles[role]) disableRole(role);
    else enableRole(role);
  }

  if (support === "checking" || support === "unsupported") return null;

  if (support === "ios-needs-home-screen") {
    return (
      <section className="flex gap-3.5 border-y border-rule py-[18px]">
        <BellIcon />
        <div>
          <p className="font-display text-[20px] leading-tight font-medium">Ειδοποιήσεις</p>
          <p className="mt-1 text-[14.5px] leading-relaxed text-ink/65">
            Για να λαμβάνεις ειδοποιήσεις στο iPhone, πρόσθεσε πρώτα τη σελίδα στην Αρχική Οθόνη: πάτα το εικονίδιο
            κοινοποίησης <span aria-hidden="true">⎋</span> και μετά «Προσθήκη στην Αρχική Οθόνη».
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col border-y border-rule py-3">
      {visibleRoles.map((role) => (
        <label key={role} className="flex min-h-14 cursor-pointer items-center gap-3.5">
          <BellIcon />
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-[20px] leading-tight font-medium">Ειδοποιήσεις</span>
            <span className="text-[14.5px] text-ink/65">{ROLE_LABEL[role]}</span>
          </span>
          {/* Outline switch: the real checkbox stays in the DOM (focusable,
              announced) and the track/knob are drawn from its state. */}
          <span className="relative ml-auto inline-flex shrink-0">
            <input
              type="checkbox"
              role="switch"
              checked={roles[role]}
              disabled={busy === role}
              onChange={() => toggle(role)}
              className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
            />
            <span className="h-[30px] w-[50px] rounded-full border border-rule-strong bg-plate transition-colors peer-checked:border-terracotta peer-checked:bg-terracotta-tint peer-disabled:opacity-50 peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terracotta" />
            <span className="pointer-events-none absolute top-[4px] left-[4px] h-[22px] w-[22px] rounded-full border border-rule-strong bg-paper transition-transform peer-checked:translate-x-5 peer-checked:border-terracotta peer-checked:bg-terracotta motion-reduce:transition-none" />
          </span>
        </label>
      ))}
    </section>
  );
}

function BellIcon() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="h-[26px] w-[26px] shrink-0 text-ink/65"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21.5V14a7 7 0 0 1 14 0v7.5l2 2.5H7l2-2.5Z" />
      <path d="M13.5 27a2.6 2.6 0 0 0 5 0" />
    </svg>
  );
}
