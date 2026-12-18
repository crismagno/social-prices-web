"use client";

import {
  App,
  Button,
  Card,
  Col,
  Descriptions,
  Row,
  Tabs,
  Tag,
  Tooltip,
} from "antd";
import moment from "moment";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { Params } from "next/dist/shared/lib/router/utils/route-matcher";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import {
  EditOutlined,
  ExportOutlined,
  GlobalOutlined,
  LinkOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";

import ContainerTitle from "../../../components/common/ContainerTitle/ContainerTitle";
import { ImageOrDefault } from "../../../components/common/ImageOrDefault/ImageOrDefault";
import LoadingFull from "../../../components/common/LoadingFull/LoadingFull";
import { TagCategoriesCustomAntd } from "../../../components/common/TagCategoriesCustomAntd/TagCategoriesCustomAntd";
import { TagTagsCustomAntd } from "../../../components/common/TagTagsCustomAntd/TagTagsCustomAntd";
import Layout from "../../../components/template/Layout/Layout";
import useAppData from "../../../data/context/app/useAppData";
import useLanguageData from "../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import AppsEnum from "../../../shared/business/apps/apps.enum";
import { IAppCatalogItem } from "../../../shared/business/apps/apps.types";
import CategoriesEnum from "../../../shared/business/categories/categories.enum";
import AddressEnum from "../../../shared/business/shared/address/address.enum";
import { IAddress } from "../../../shared/business/shared/address/address.interface";
import PhoneNumberEnum from "../../../shared/business/shared/phone/phone-number.enum";
import { IPhoneNumber } from "../../../shared/business/shared/phone/phone-number.interface";
import { IStoreSite } from "../../../shared/business/store-sites/store-site.interface";
import StoresEnum from "../../../shared/business/stores/stores.enum";
import TagsEnum from "../../../shared/business/tags/tags.enum";
import Urls from "../../../shared/common/routes-app/routes-app";
import DatesEnum from "../../../shared/utils/dates/dates.enum";
import ImagesEnum from "../../../shared/utils/images/images.enum";
import { useFindCategoriesByType } from "../../categories/useFindCategoriesByType";
import LinkedNotesTab from "../../notes/components/LinkedNotesTab/LinkedNotesTab";
import { SalesBalance } from "../../sales/components/SalesBalance/SalesBalance";
import { SalesChart } from "../../sales/components/SalesChart/SalesChart";
import { SalesChartsStatistics } from "../../sales/components/SalesChartsStatistics/SalesChartsStatistics";
import SalesTable from "../../sales/components/SalesTable/SalesTable";
import { useFindTagsByType } from "../../tags/useFindTagsByType";
import { useFindStoreById } from "../detail/useFindStoreById";
import StoreCustomersTable from "./StoreCustomersTable";
import StoreProductsTable from "./StoreProductsTable";

export default function StorePage() {
  const router: AppRouterInstance = useRouter();
  const params: Params = useParams();
  const { t } = useLanguageData();

  const { message } = App.useApp();

  const {
    apps: { catalog },
  } = useAppData();

  // Only for an account that may use the site app.
  const canEditSite: boolean = catalog.some(
    (app: IAppCatalogItem) => app.id === AppsEnum.App.SITE && app.enabled,
  );

  const { isLoadingStore, store } = useFindStoreById(params?.storeId);

  const { categories, isLoading: isLoadingCategories } =
    useFindCategoriesByType(CategoriesEnum.Type.STORE);

  const { tags, isLoading: isLoadingTags } = useFindTagsByType(
    TagsEnum.Type.STORE,
  );

  // The address of the store's site, once it is published.
  const [siteSlug, setSiteSlug] = useState<string | null>(null);

  const siteStoreId: string | undefined = store?._id;

  useEffect(() => {
    if (!siteStoreId || !canEditSite) {
      setSiteSlug(null);

      return;
    }

    let isCurrent: boolean = true;

    serviceMethodsInstance.storeSitesServiceMethods
      .findByStoreId(siteStoreId)
      .then((site: IStoreSite | null) => {
        if (isCurrent) {
          setSiteSlug(site?.isPublished ? site.slug : null);
        }
      })
      // No site to open: the button just stays out.
      .catch(() => undefined);

    return () => {
      isCurrent = false;
    };
  }, [siteStoreId, canEditSite]);

  if (isLoadingStore || !store || isLoadingCategories || isLoadingTags) {
    return <LoadingFull />;
  }

  const storeId: string = store._id;

  const handleEditStore = () => {
    router.push(Urls.EDIT_STORE.replace(":storeId", storeId));
  };

  return (
    <Layout
      subtitle={`${t("stores.storeSubtitle")} - ${store.name}`}
      title={t("stores.title")}
      hasBackButton
    >
      <Card className="h-min-80 mt-2">
        <Row gutter={[4, 4]}>
          <Col
            xs={24}
            sm={10}
            md={5}
            className="flex flex-col justify-start items-center"
          >
            <ImageOrDefault
              src={store.logo}
              width={240}
              defaultImage={ImagesEnum.FilesNames.DefaultStoreImage}
            />

            <h3 className="md:text-2xl font-semibold text-blueGray-700 mt-1 mb-1">
              {store.name}
            </h3>

            <Tooltip title={t("stores.storeEmail")}>
              <a
                href={`mailto:${store.email}`}
                className="flex items-center text-sm leading-normal text-gray-400 
                  font-bold px-2 py-1 shadow-sm rounded-lg border border-gray-300 mt-1"
              >
                {store.email}
              </a>
            </Tooltip>

            <Tag color={StoresEnum.StatusColor[store.status]} className="mt-2">
              {t(StoresEnum.StatusLabel[store.status])}
            </Tag>
          </Col>

          <Col xs={24} sm={14} md={19}>
            <ContainerTitle
              title={t("stores.information")}
              extraHeader={
                <div className="flex gap-2">
                  <Tooltip title={t("stores.goToCreateSaleTooltip")}>
                    <Button
                      type="primary"
                      icon={<ShoppingCartOutlined />}
                      onClick={() =>
                        router.push(
                          Urls.SALES_CREATE_BY_STORE.replace(
                            ":storeId",
                            storeId,
                          ),
                        )
                      }
                    >
                      {t("stores.goToCreateSale")}
                    </Button>
                  </Tooltip>
                  <Tooltip title={t("stores.copyChatLinkTooltip")}>
                    <Button
                      icon={<LinkOutlined />}
                      onClick={async () => {
                        // What a customer opens to talk to this store.
                        const link: string = `${window.location.origin}${Urls.CUSTOMER_CHAT_STORE.replace(
                          ":storeId",
                          storeId,
                        )}`;

                        try {
                          await navigator.clipboard.writeText(link);

                          message.success(t("stores.chatLinkCopied"));
                        } catch {
                          // No clipboard access: the link is shown to be copied by hand.
                          message.info(link, 10);
                        }
                      }}
                    >
                      {t("stores.copyChatLink")}
                    </Button>
                  </Tooltip>
                  {canEditSite && (
                    <Tooltip title={t("stores.editSiteTooltip")}>
                      <Button
                        icon={<GlobalOutlined />}
                        onClick={() =>
                          router.push(
                            Urls.APPS_SITE_STORE.replace(":storeId", storeId),
                          )
                        }
                      >
                        {t("stores.editSite")}
                      </Button>
                    </Tooltip>
                  )}
                  {siteSlug && (
                    <Tooltip title={t("stores.openSiteTooltip")}>
                      <Button
                        icon={<ExportOutlined />}
                        href={Urls.SITE.replace(":slug", siteSlug)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("stores.openSite")}
                      </Button>
                    </Tooltip>
                  )}
                  <Tooltip title={t("stores.goToStores")}>
                    <Button
                      type="primary"
                      icon={<ShopOutlined />}
                      onClick={() => router.push(Urls.STORES)}
                    >
                      {t("stores.title")}
                    </Button>
                  </Tooltip>
                  <Tooltip title={t("stores.editStore")}>
                    <Button
                      type="success"
                      icon={<EditOutlined />}
                      onClick={handleEditStore}
                    >
                      {t("common.edit")}
                    </Button>
                  </Tooltip>
                </div>
              }
            >
              <Row gutter={[16, 16]}>
                {/* Basic Information */}
                <Col xs={24}>
                  <Descriptions
                    bordered
                    column={{ xs: 1, sm: 1, md: 2, lg: 3, xl: 3 }}
                    size="small"
                  >
                    <Descriptions.Item label={t("common.name")} span={2}>
                      <span className="font-medium">{store.name}</span>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("stores.type")}>
                      <Tag color="blue">
                        {t(
                          StoresEnum.TypeLabels[
                            store.type ?? StoresEnum.Type.OTHER
                          ],
                        )}
                      </Tag>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("common.email")}>
                      <a
                        href={`mailto:${store.email}`}
                        className="text-blue-600"
                      >
                        {store.email}
                      </a>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("stores.cnpjCpf")}>
                      <Tag color="purple">{store.cnpj || "-"}</Tag>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("common.status")}>
                      <Tag color={StoresEnum.StatusColor[store.status]}>
                        {t(StoresEnum.StatusLabel[store.status])}
                      </Tag>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("stores.startedAt")}>
                      {store.startedAt
                        ? moment(store.startedAt).format(
                            DatesEnum.Format.DDMMYYY,
                          )
                        : "-"}
                    </Descriptions.Item>

                    {/* Same default as the edit form: a store without the
                        flag is in the search. */}
                    <Descriptions.Item label={t("stores.visibleInSearch")}>
                      <Tooltip title={t("stores.visibleInSearchHelp")}>
                        <Tag
                          color={
                            store.isVisibleInSearch ?? true ? "green" : "red"
                          }
                        >
                          {store.isVisibleInSearch ?? true
                            ? t("common.yes")
                            : t("common.no")}
                        </Tag>
                      </Tooltip>
                    </Descriptions.Item>
                  </Descriptions>
                </Col>

                {/* Description & About */}
                {(store.description || store.about) && (
                  <Col xs={24}>
                    <Descriptions bordered column={1} size="small">
                      {store.description && (
                        <Descriptions.Item label={t("stores.description")}>
                          <div className="max-h-20 overflow-y-auto">
                            {store.description}
                          </div>
                        </Descriptions.Item>
                      )}

                      {store.about && (
                        <Descriptions.Item label={t("stores.about")}>
                          <div className="max-h-20 overflow-y-auto">
                            {store.about}
                          </div>
                        </Descriptions.Item>
                      )}
                    </Descriptions>
                  </Col>
                )}

                {/* Phone Numbers */}
                {store.phoneNumbers && store.phoneNumbers.length > 0 && (
                  <Col xs={24}>
                    <Descriptions bordered column={1} size="small">
                      <Descriptions.Item label={t("stores.phoneNumbers")}>
                        <div className="flex flex-col gap-2">
                          {store.phoneNumbers.map(
                            (phone: IPhoneNumber, index: number) => (
                              <div
                                key={index}
                                className="flex items-center gap-2 flex-wrap"
                              >
                                <Tag color="blue">
                                  {t(PhoneNumberEnum.TypeLabels[phone.type])}
                                </Tag>
                                <a
                                  href={`tel:${phone.number}`}
                                  className="text-blue-600 font-medium"
                                >
                                  {phone.number}
                                </a>
                                {phone.messengers &&
                                  phone.messengers.length > 0 && (
                                    <div className="flex gap-1">
                                      {phone.messengers.map(
                                        (
                                          messenger: PhoneNumberEnum.PhoneNumberMessenger,
                                          messengerIndex: number,
                                        ) => (
                                          <Tag
                                            key={messengerIndex}
                                            color="green"
                                          >
                                            {t(
                                              PhoneNumberEnum
                                                .PhoneNumberMessengerLabels[
                                                messenger
                                              ],
                                            )}
                                          </Tag>
                                        ),
                                      )}
                                    </div>
                                  )}
                              </div>
                            ),
                          )}
                        </div>
                      </Descriptions.Item>
                    </Descriptions>
                  </Col>
                )}

                {/* Addresses */}
                {store.addresses && store.addresses.length > 0 && (
                  <Col xs={24}>
                    <Descriptions bordered column={1} size="small">
                      <Descriptions.Item label={t("stores.addresses")}>
                        <div className="flex flex-col gap-3">
                          {store.addresses.map(
                            (address: IAddress, index: number) => (
                              <div
                                key={index}
                                className="border-l-4 border-blue-500 pl-3 py-2 bg-gray-50 rounded"
                              >
                                <div className="flex flex-wrap gap-1 mb-2">
                                  {address.types &&
                                    address.types.map(
                                      (
                                        type: AddressEnum.Type,
                                        typeIndex: number,
                                      ) => (
                                        <Tag key={typeIndex} color="purple">
                                          {t(AddressEnum.TypesLabels[type])}
                                        </Tag>
                                      ),
                                    )}
                                </div>
                                <div className="text-sm space-y-1">
                                  <div>
                                    <span className="font-medium">
                                      {address.address1}
                                    </span>
                                    {address.address2 && (
                                      <span>, {address.address2}</span>
                                    )}
                                  </div>
                                  <div className="text-gray-600">
                                    {address.district}, {address.city} -{" "}
                                    {address.state?.name}
                                  </div>
                                  <div className="text-gray-600">
                                    {address.zip} - {address.country?.name}
                                  </div>
                                  {address.description && (
                                    <div className="text-gray-500 italic">
                                      {address.description}
                                    </div>
                                  )}
                                </div>
                              </div>
                            ),
                          )}
                        </div>
                      </Descriptions.Item>
                    </Descriptions>
                  </Col>
                )}

                {/* Categories & Tags */}
                <Col xs={24}>
                  <Descriptions bordered column={1} size="small">
                    <Descriptions.Item label={t("categories.title")}>
                      <div className="max-w-full overflow-x-auto py-1">
                        <div className="flex flex-wrap gap-1">
                          <TagCategoriesCustomAntd
                            categories={categories}
                            useTag
                            categoriesIds={store.categoriesIds}
                          />
                        </div>
                      </div>
                    </Descriptions.Item>

                    <Descriptions.Item label={t("tags.title")}>
                      <div className="max-w-full overflow-x-auto py-1">
                        <div className="flex flex-wrap gap-1">
                          <TagTagsCustomAntd
                            tags={tags}
                            useTag
                            tagsIds={store.tagsIds}
                          />
                        </div>
                      </div>
                    </Descriptions.Item>
                  </Descriptions>
                </Col>

                {/* Dates */}
                <Col xs={24}>
                  <Descriptions
                    bordered
                    column={{ xs: 1, sm: 2, md: 2, lg: 3, xl: 3 }}
                    size="small"
                  >
                    <Descriptions.Item label={t("profile.createdAt")}>
                      {store.createdAt
                        ? moment(store.createdAt).format(
                            DatesEnum.Format.DDMMYYYYhhmmss,
                          )
                        : "-"}
                    </Descriptions.Item>

                    <Descriptions.Item label={t("profile.updatedAt")}>
                      {store.updatedAt
                        ? moment(store.updatedAt).format(
                            DatesEnum.Format.DDMMYYYYhhmmss,
                          )
                        : "-"}
                    </Descriptions.Item>
                  </Descriptions>
                </Col>
              </Row>
            </ContainerTitle>
          </Col>
        </Row>
      </Card>

      <Card className="mt-4">
        <Tabs
          defaultActiveKey="1"
          items={[
            {
              key: "1",
              label: t("stores.salesChart"),
              children: (
                <>
                  <SalesBalance storeId={storeId} />
                  <SalesChartsStatistics storeId={storeId} />
                  <SalesChart storeId={storeId} />
                </>
              ),
            },
            {
              key: "2",
              label: t("stores.salesTable"),
              children: <SalesTable storeId={storeId} />,
            },
            {
              key: "3",
              label: t("stores.customersTab"),
              children: <StoreCustomersTable storeId={storeId} />,
            },
            {
              key: "4",
              label: t("stores.productsTab"),
              children: <StoreProductsTable storeId={storeId} />,
            },
            {
              key: "5",
              label: t("notes.title"),
              children: <LinkedNotesTab storeId={storeId} />,
            },
          ]}
        />
      </Card>
    </Layout>
  );
}
