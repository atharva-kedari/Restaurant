"use client";
import { Receipt as Printable, type Bill } from "../../components/receipt";

export type Paid = { order: Bill };

export function Receipt({ paid, onNext }: { paid: Paid; onNext: () => void }) {
  return (
    <main className="px-5 py-6">
      <Printable order={paid.order}><button type="button" onClick={onNext} className="rounded-full border border-line px-4 py-2">Next order</button></Printable>
    </main>
  );
}
