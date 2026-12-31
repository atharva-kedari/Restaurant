import { z } from "zod";

export const lines = z.array(z.object({ key: z.string().max(300), itemId: z.string().max(60), optionIds: z.array(z.string().max(60)).max(20), quantity: z.int().min(1).max(20) })).min(1).max(30);
export const note = z.string().trim().max(140).optional();
export const couponCode = z.string().trim().toUpperCase().max(20).optional();
export const orderId = z.string().regex(/^[a-f0-9]{24}$/);
export const paise = z.int().min(0).max(100_000_000);
