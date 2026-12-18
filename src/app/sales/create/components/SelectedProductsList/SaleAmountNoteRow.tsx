import { Button, Input, InputNumber, Tooltip } from "antd";
import { Control, Controller } from "react-hook-form";

import { ReloadOutlined } from "@ant-design/icons";

import useLanguageData from "../../../../../data/context/language/useLanguageData";
import {
  formatterMoney,
  parserMoney,
} from "../../../../../shared/utils/strings/string";
import { TFormSchema } from "../../page";

interface Props {
  control: Control<TFormSchema>;
  // The part of the sale the row edits.
  name: "discount" | "shipping" | "tax" | "additionalCharges";
  label: string;
  amountLabel: string;
  max?: number;
  // Puts back what the store's rules give; shown only when given.
  onRecalculate?: () => void;
  // Something to be aware of about the amount, under it.
  warning?: string;
}

/**
 * One line of the cart's totals with an amount and its description, both
 * typed in place.
 */
export const SaleAmountNoteRow: React.FC<Props> = ({
  control,
  name,
  label,
  amountLabel,
  max,
  onRecalculate,
  warning,
}) => {
  const { t } = useLanguageData();

  return (
    <div className="border-b border-slate-100 px-4 py-2">
      <div className="flex items-center justify-between gap-2">
        <label className="mr-auto font-semibold">{label}:</label>

        {onRecalculate && (
          <Tooltip title={t("sales.chargesRecalculate")}>
            <Button
              type="text"
              size="small"
              aria-label={`${label} - ${t("sales.chargesRecalculate")}`}
              icon={<ReloadOutlined />}
              onClick={onRecalculate}
            />
          </Tooltip>
        )}

        <Controller
          control={control}
          name={`${name}.amount`}
          render={({ field }) => (
            <InputNumber
              className="w-32 shrink-0"
              formatter={formatterMoney}
              parser={parserMoney}
              min={0}
              max={max}
              aria-label={amountLabel}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onBlur={field.onBlur}
              onChange={field.onChange}
            />
          )}
        />
      </div>

      {warning && <p className="mt-1 text-xs text-amber-600">{warning}</p>}

      <Controller
        control={control}
        name={`${name}.note`}
        render={({ field }) => (
          <Input.TextArea
            className="mt-2 w-full"
            autoSize={{ minRows: 2, maxRows: 5 }}
            placeholder={t("sales.amountNotePlaceholder")}
            aria-label={`${label} - ${t("common.note")}`}
            name={field.name}
            ref={field.ref}
            value={field.value ?? ""}
            onBlur={field.onBlur}
            onChange={(event) => field.onChange(event.target.value || null)}
          />
        )}
      />
    </div>
  );
};
