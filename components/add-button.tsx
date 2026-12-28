"use client";
import { useState } from "react";
import { addToCart } from "../lib/cart-store";
import type { MenuItem } from "../lib/sample-menu";
import { CustomizeDialog } from "./customize-dialog";

export function AddButton({ item }: { item: MenuItem }) {
  const [open, setOpen] = useState(false);
  const custom = Boolean(item.groups?.length);
  return (
    <>
      <button type="button" onClick={() => (custom ? setOpen(true) : addToCart(item.id, []))} className="rounded-full bg-gold px-4 py-1.5 font-semibold text-bg hover:bg-gold-light">
        {custom ? "Customize" : "Add"}
      </button>
      {open && <CustomizeDialog item={item} action="Add" onSave={(ids) => addToCart(item.id, ids)} onClose={() => setOpen(false)} />}
    </>
  );
}
