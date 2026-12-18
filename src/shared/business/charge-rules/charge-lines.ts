import { IChargeLine } from "./charge-rules.interface";

interface ISaleLine {
  productId: string;
  storeId?: string | null;
  price: number;
  quantity: number;
}

/**
 * The lines of a sale as the shipping and the tax read them. `lineDiscounts`
 * is what each line got, when that is known; otherwise the discount of the
 * sale is shared by the value of each line.
 */
export const toChargeLines = (
  lines: ISaleLine[],
  discountAmount: number,
  lineDiscounts?: number[] | null,
): IChargeLine[] => {
  const subtotal: number = lines.reduce(
    (sum: number, line: ISaleLine) => sum + line.price * line.quantity,
    0,
  );

  const discount: number = Math.min(Math.max(discountAmount || 0, 0), subtotal);

  return lines.map((line: ISaleLine, index: number): IChargeLine => {
    const value: number = line.price * line.quantity;

    const shared: number = subtotal > 0 ? (discount * value) / subtotal : 0;

    return {
      productId: line.productId,
      storeId: line.storeId ?? null,
      price: line.price,
      quantity: line.quantity,
      discount:
        Math.round(Math.min(lineDiscounts?.[index] ?? shared, value) * 100) /
        100,
    };
  });
};
