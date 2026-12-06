"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useDeleteMyAccountMutation } from "@/lib/api/farmnomad";
import { apiError } from "@/lib/api/errors";
import { clearSession } from "@/lib/auth/session";
import { FEATURES } from "@/lib/features";
import { SUPPORT_EMAIL } from "@/components/site/LegalPage";
import { Field, input } from "@/components/app/ProductSheet";
import { Button } from "@/components/app/ui";

/** Red outline: clearly destructive, but quieter than the solid red used for the final step. */
const DANGER_OUTLINE =
  "inline-flex h-8 items-center rounded-[7px] px-3 font-medium text-app-red shadow-[0_0_0_1px_color-mix(in_srgb,var(--a-red)_45%,transparent)] transition-colors hover:bg-app-red-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-app-red";

/**
 * UK GDPR right to erasure, self-service. The server keeps what the law needs (order and payment
 * records for HMRC) and removes or anonymises the rest. Until it can, this says how to ask.
 */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [del, { isLoading }] = useDeleteMyAccountMutation();
  const ready = confirm.trim().toUpperCase() === "DELETE" && password.length > 0;

  async function go() {
    try {
      await del({ password }).unwrap();
      clearSession();
      toast.success("Your account has been deleted");
      // A full load, so nothing of the account stays in memory.
      window.location.assign("/");
    } catch (e) {
      toast.error("Couldn't delete your account", { description: apiError(e, "Check your password and try again.") });
    }
  }

  return (
    <div className="rounded-xl p-5 shadow-[0_0_0_1px_var(--a-line)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-prose">
          <p className="font-medium">Delete account</p>
          <p className="text-app-faint">Removes your profile, addresses and listings. Order and payment records are kept for six years, as HMRC requires, then deleted.</p>
        </div>
        {!FEATURES.accountDeletion ? (
          <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Please delete my FarmNomad account")}`} className={DANGER_OUTLINE}>
            Ask us to delete it
          </a>
        ) : (
          !open && (
            <button type="button" onClick={() => setOpen(true)} className={DANGER_OUTLINE}>
              Delete account
            </button>
          )
        )}
      </div>
      {FEATURES.accountDeletion && open && (
        <div className="mt-4 grid gap-3 border-t border-app-line pt-4 sm:grid-cols-2">
          <p className="text-ui-sm text-app-muted sm:col-span-2">
            This can&apos;t be undone. Open orders must be delivered or cancelled first, and any earnings still to be paid out will be.
          </p>
          <Field label="Your password">
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={input(false)} autoComplete="current-password" />
          </Field>
          <Field label="Type DELETE to confirm">
            <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input(false)} autoComplete="off" />
          </Field>
          <div className="flex gap-2 sm:col-span-2 sm:justify-end">
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Keep my account
            </Button>
            <Button variant="danger" disabled={!ready || isLoading} onClick={go}>
              {isLoading ? "Deleting…" : "Delete for good"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
