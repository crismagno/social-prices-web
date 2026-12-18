"use client";

import { Card } from "antd";

import ContainerTitle from "../../components/common/ContainerTitle/ContainerTitle";
import Description from "../../components/common/Description/Description";
import { LanguageSelector } from "../../components/common/LanguageSelector/LanguageSelector";
import Layout from "../../components/template/Layout/Layout";
import ThemeButton from "../../components/template/ThemeButton/ThemeButton";
import useAuthData from "../../data/context/auth/useAuthData";
import useLanguageData from "../../data/context/language/useLanguageData";
import { MenuPositionSelector } from "./MenuPositionSelector";
import { SalesSettings } from "./SalesSettings";

export default function SettingsPage() {
  const { t } = useLanguageData()!;
  const { isCustomer } = useAuthData();

  return (
    <Layout
      subtitle={t("settings.subtitle")}
      title={t("settings.title")}
      hasBackButton
    >
      <Card className="h-min-80 mt-10">
        <ContainerTitle title={t("settings.layout")} className="mt-6 text-base">
          <div className="flex flex-col gap-6">
            <Description
              label={`${t("settings.colorMode")}: `}
              description={<ThemeButton />}
            />

            <div className="mt-4 w-60">
              <LanguageSelector />
            </div>

            <Description
              label={`${t("settings.menuPosition")}: `}
              description={
                <div className="mt-1">
                  <MenuPositionSelector />
                </div>
              }
            />
          </div>
        </ContainerTitle>

        {/* The sales preferences belong to the company side of an account. */}
        {!isCustomer && (
          <ContainerTitle
            title={t("settings.sales")}
            className="mt-10 text-base"
          >
            <SalesSettings />
          </ContainerTitle>
        )}
      </Card>
    </Layout>
  );
}
