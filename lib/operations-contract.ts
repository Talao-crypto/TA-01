export type OperationScope = { organizationId: string; eventId: string; counterId: string };
export type CatalogEvent = { id: string; organizationId: string; counterId: string; name: string; counterName: string; counterLocation: string; isOpen: boolean; version: number };
export type CatalogProduct = { id: string; name: string; description: string; priceCents: number; isAvailable: boolean; alcoholic: boolean; stockTotal: number; stockReserved: number; stockSold: number; version: number };
export type CatalogSnapshot = { event: CatalogEvent; products: CatalogProduct[] };
export type ProductFields = Pick<CatalogProduct, "name" | "description" | "priceCents" | "isAvailable" | "alcoholic" | "stockTotal">;
export type OperationMutation = { scope: OperationScope } & (
  { action: "product"; productId: string; version: number } & ProductFields |
  { action: "createProduct" } & ProductFields |
  { action: "event"; version: number; name: string; counterName: string; counterLocation: string; isOpen: boolean }
);
