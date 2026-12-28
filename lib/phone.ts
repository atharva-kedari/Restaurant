type PhoneUser = { primaryPhoneNumber: { phoneNumber: string; verification: { status: string } | null } | null } | null;

/** Returns the number only when the provider has verified it and it is in E.164 form (+919876543210). */
export function verifiedPhone(user: PhoneUser): string | null {
  const phone = user?.primaryPhoneNumber;
  if (phone?.verification?.status !== "verified") return null;
  return /^\+[1-9]\d{7,14}$/.test(phone.phoneNumber) ? phone.phoneNumber : null;
}
