"use client";

import { useEffect, useState } from "react";

import { App, Avatar, Button, Select } from "antd";

import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import useAuthData from "../../data/context/auth/useAuthData";
import useLanguageData from "../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { ICustomer } from "../../shared/business/customers/customer.interface";
import IUser, {
  IUserSettings,
} from "../../shared/business/users/user.interface";
import UsersEnum from "../../shared/business/users/users.enum";
import { getImageUrl } from "../../shared/utils/images/images-url";
import ImagesEnum from "../../shared/utils/images/images.enum";
import { SelectCustomer } from "../sales/create/components/SelectCustomer/SelectCustomer";
import { useDefaultSaleCustomer } from "../sales/useDefaultSaleCustomer";

const hintClassName: string = "text-sm text-gray-500 dark:text-ink-300";

/**
 * The sales preferences of the account. Each change is saved right away, like
 * the theme and the language above it.
 */
export const SalesSettings: React.FC = () => {
  const { t } = useLanguageData();
  const { message } = App.useApp();
  const { user, updateUserSession } = useAuthData();

  const [isSaving, setIsSaving] = useState<boolean>(false);

  const { customer: savedCustomer } = useDefaultSaleCustomer();

  // Shown right after picking, without waiting for the saved one to reload.
  const [defaultCustomer, setDefaultCustomer] = useState<ICustomer | null>(
    null,
  );

  useEffect(() => {
    setDefaultCustomer(savedCustomer);
  }, [savedCustomer]);

  const settings: IUserSettings = {
    salesChartDateRange: user?.settings?.salesChartDateRange ?? null,
    defaultSaleCustomerId: user?.settings?.defaultSaleCustomerId ?? null,
  };

  const saveSettings = async (patch: Partial<IUserSettings>) => {
    try {
      setIsSaving(true);

      const userUpdated: IUser =
        await serviceMethodsInstance.usersServiceMethods.updateUserSettings({
          ...settings,
          ...patch,
        });

      updateUserSession(userUpdated);

      message.success(t("settings.saved"));
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectDefaultCustomer = async (customer: ICustomer | null) => {
    setDefaultCustomer(customer);

    await saveSettings({ defaultSaleCustomerId: customer?._id ?? null });
  };

  return (
    <div className="flex flex-col gap-6 mt-4">
      <div className="flex flex-col gap-1">
        <label>{t("settings.salesChartDateRange")}:</label>

        <Select
          className="w-60"
          disabled={isSaving}
          value={
            settings.salesChartDateRange ??
            UsersEnum.DEFAULT_SALES_CHART_DATE_RANGE
          }
          onChange={(salesChartDateRange: UsersEnum.SalesChartDateRange) =>
            saveSettings({ salesChartDateRange })
          }
          options={Object.values(UsersEnum.SalesChartDateRange).map(
            (dateRange: UsersEnum.SalesChartDateRange) => ({
              value: dateRange,
              label: t(UsersEnum.SalesChartDateRangeLabels[dateRange]),
            }),
          )}
        />

        <span className={hintClassName}>
          {t("settings.salesChartDateRangeHint")}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <label>{t("settings.defaultSaleCustomer")}:</label>

        <div className="flex flex-wrap items-center gap-3">
          <SelectCustomer
            // Remounted so the select follows the customer shown beside it.
            key={defaultCustomer?._id ?? "none"}
            initialCustomer={defaultCustomer}
            showNewCustomerOption={false}
            onSelectCustomer={handleSelectDefaultCustomer}
            style={{ width: 240 }}
          />

          {defaultCustomer ? (
            <div className="flex items-center gap-2">
              <Avatar
                size="small"
                src={
                  defaultCustomer.avatar
                    ? getImageUrl(defaultCustomer.avatar)
                    : ImagesEnum.FilesNames.DefaultAvatarImage
                }
              />

              <span className="font-medium">{defaultCustomer.name}</span>

              <Button
                danger
                type="text"
                size="small"
                disabled={isSaving}
                onClick={() => handleSelectDefaultCustomer(null)}
              >
                {t("settings.removeDefaultCustomer")}
              </Button>
            </div>
          ) : (
            <span className={hintClassName}>
              {t("settings.noDefaultCustomer")}
            </span>
          )}
        </div>

        <span className={hintClassName}>
          {t("settings.defaultSaleCustomerHint")}
        </span>
      </div>
    </div>
  );
};
