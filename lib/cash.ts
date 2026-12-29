export function changeFor(totalPaise: number, receivedPaise: number) {
  if (!Number.isSafeInteger(receivedPaise) || receivedPaise < totalPaise) throw new Error("Cash received is less than the total");
  return receivedPaise - totalPaise;
}

/** Accepts a 10-digit Indian mobile number or full E.164. Returns null if neither. */
export function toE164(input: string) {
  const text = input.replace(/[\s-]/g, "");
  if (/^[6-9]\d{9}$/.test(text)) return `+91${text}`;
  return /^\+[1-9]\d{7,14}$/.test(text) ? text : null;
}
