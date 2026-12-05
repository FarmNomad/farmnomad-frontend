"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRecordProofMutation } from "@/lib/api/farmnomad";
import { useUploadImageMutation } from "@/lib/api/cropScan.api";
import { apiError } from "@/lib/api/errors";
import type { Order } from "@/lib/types/api";
import { Sheet } from "@/components/app/Sheet";
import { Field, input } from "@/components/app/ProductSheet";
import { PhotoInput } from "@/components/app/PhotoInput";
import { Button, orderRef } from "@/components/app/ui";

const LEFT = ["Handed to customer", "Front door", "Porch", "With a neighbour", "Safe place"];

/**
 * Proof of delivery: a photo of the order where it was left. Settles "it never came" in seconds,
 * for the buyer and for the driver. `onDone` runs once the proof is saved.
 */
export function ProofDialog({ order, onClose, onDone }: { order: Order; onClose: () => void; onDone: () => void }) {
  const [photo, setPhoto] = useState<File | null>(null);
  const [left, setLeft] = useState(LEFT[0]);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [upload, up] = useUploadImageMutation();
  const [record, r] = useRecordProofMutation();

  async function save() {
    setTried(true);
    if (!photo) return;
    try {
      const { url } = await upload(photo).unwrap();
      await record({ id: order.id, photoUrl: url, leftAt: left, note: note.trim() || undefined }).unwrap();
      onDone();
    } catch (e) {
      toast.error("Couldn't save the photo", { description: apiError(e, "Check your signal and try again.") });
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      width={440}
      title="Photo of the delivery"
      subtitle={`${orderRef(order.id)} · ${order.customerName}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Not yet
          </Button>
          <Button variant="primary" disabled={up.isLoading || r.isLoading} onClick={save}>
            {up.isLoading ? "Uploading…" : r.isLoading ? "Saving…" : "Save and mark delivered"}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 px-5 py-5">
        <p className="text-ui-sm text-app-muted">Show the order where you left it, with the door or house number in shot if you can. The customer sees this photo.</p>
        <div className="grid gap-2">
          <PhotoInput value={photo} onChange={setPhoto} label="Take the photo" />
          {tried && !photo && <p className="text-ui-sm text-app-red">Take a photo to finish the delivery.</p>}
        </div>
        <div className="grid gap-2" role="radiogroup" aria-label="Where it was left">
          <p className="font-medium">Where did you leave it?</p>
          <div className="flex flex-wrap gap-1.5">
            {LEFT.map((x) => (
              <button key={x} type="button" role="radio" aria-checked={left === x} onClick={() => setLeft(x)} className={`h-8 rounded-full px-3 text-ui-sm font-medium transition-colors ${left === x ? "bg-app-primary text-app-on-primary" : "text-app-muted shadow-[inset_0_0_0_1px_var(--a-line-strong)] hover:bg-app-hover"}`}>
                {x}
              </button>
            ))}
          </div>
        </div>
        <Field label="Note for the customer" hint="Optional, like ‘Behind the blue bin’.">
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={140} className={input(false)} />
        </Field>
      </div>
    </Sheet>
  );
}
