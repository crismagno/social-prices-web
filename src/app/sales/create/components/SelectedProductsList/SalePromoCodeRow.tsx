import { Input } from "antd";
import { Control, Controller } from "react-hook-form";

import useLanguageData from "../../../../../data/context/language/useLanguageData";
import { formatToMoneyDecimal } from "../../../../../shared/utils/strings/string";
import { TFormSchema } from "../../page";
import {
  ISuggestedSaleDiscount,
  TPromoCodeStatus,
} from "../../useSuggestedSaleDiscount";

interface Props {
  control: Control<TFormSchema>;
  suggestedDiscount: ISuggestedSaleDiscount;
}

/**
 * Where a promo code is typed in the cart's totals, and where the cart says
 * what the discounts of the products and the code take off. Both go to the
 * discount row below, which stays open to be changed.
 */
export const SalePromoCodeRow: React.FC<Props> = ({
  control,
  suggestedDiscount,
}) => {
  const { t } = useLanguageData();

  const status: TPromoCodeStatus = suggestedDiscount.promoCodeStatus;

  const { discountAmount, promoCodeAmount } = suggestedDiscount;

  return (
    <div className="border-b border-slate-100 px-4 py-2">
      <div className="flex items-center justify-between gap-2">
        <label className="font-semibold">
          {t("promoCodes.enterPromoCode")}:
        </label>

        <Controller
          control={control}
          name="promoCode"
          render={({ field }) => (
            <Input
              className="w-40 shrink-0"
              style={{ textTransform: "uppercase" }}
              allowClear
              maxLength={30}
              status={status === "unknown" ? "error" : undefined}
              aria-label={t("promoCodes.enterPromoCode")}
              name={field.name}
              ref={field.ref}
              value={field.value ?? ""}
              onBlur={field.onBlur}
              onChange={(event) => field.onChange(event.target.value || null)}
            />
          )}
        />
      </div>

      {status !== "none" && (
        <div
          role="status"
          className={`mt-1 text-end text-xs ${
            status === "applied" ? "text-green-600" : "text-red-500"
          }`}
        >
          {status === "applied"
            ? t("promoCodes.codeApplied")
            : t("promoCodes.codeNotFound")}
        </div>
      )}

      {(discountAmount > 0 || promoCodeAmount > 0) && (
        <div className="mt-1 text-end text-xs text-slate-500">
          {t("discounts.ofProducts")}: {formatToMoneyDecimal(discountAmount)}
          {promoCodeAmount > 0 &&
            ` · ${t("promoCodes.enterPromoCode")}: ${formatToMoneyDecimal(
              promoCodeAmount,
            )}`}
        </div>
      )}
    </div>
  );
};
