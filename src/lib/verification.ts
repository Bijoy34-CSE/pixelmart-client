type MaybeSeller = { sellerVerification?: { status?: string } | null } | null | undefined;

export const isVerifiedSeller = (seller: unknown) =>
  (seller as MaybeSeller)?.sellerVerification?.status === "verified";