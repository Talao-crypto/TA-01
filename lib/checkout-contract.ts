export type CheckoutItem = { productId: string; name: string; unitPriceCents: number; quantity: number; lineTotalCents: number };
export type CheckoutOrder = { id: string; code: string; creationKey: string; status: "reserved" | "expired"; totalCents: number; createdAt: string; expiresAt: string; items: CheckoutItem[] };
