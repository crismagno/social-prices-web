"use client";

import { Fragment, RefObject, useEffect, useRef, useState } from "react";

import { Button, Card, Space, Tag, Tooltip } from "antd";
import { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { useRouter } from "next/navigation";

import {
  DownloadOutlined,
  EditOutlined,
  EnterOutlined,
  PlusOutlined,
  ShoppingCartOutlined,
  ThunderboltOutlined,
  UploadOutlined,
} from "@ant-design/icons";

import { FastSaleDrawer } from "../../components/common/FastSaleDrawer/FastSaleDrawer";
import { ImageOrDefault } from "../../components/common/ImageOrDefault/ImageOrDefault";
import LoadingFull from "../../components/common/LoadingFull/LoadingFull";
import { PhoneNumbersTag } from "../../components/common/PhoneNumbersTag/PhoneNumbersTag";
import { TagTagsCustomAntd } from "../../components/common/TagTagsCustomAntd/TagTagsCustomAntd";
import { UploadFilesDrawer } from "../../components/common/UploadFilesDrawer/UploadFilesDrawer";
import { getColumnTextSearchProps } from "../../components/custom/antd/ColumnTextSearch/columnTextSearch";
import TableCustomAntd2 from "../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import Layout from "../../components/template/Layout/Layout";
import { FeatureUsageBadge } from "../../components/common/FeatureUsageBadge/FeatureUsageBadge";
import {
  isFeatureLimitReached,
  useFeaturesUsage,
} from "../../components/common/FeatureUsageBadge/useFeaturesUsage";
import useAuthData from "../../data/context/auth/useAuthData";
import useLanguageData from "../../data/context/language/useLanguageData";
import useSocketData from "../../data/context/socket/useSocketData";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { ICustomer } from "../../shared/business/customers/customer.interface";
import FilesUploadsEnum from "../../shared/business/files-uploads/files-uploads.enum";
import PersonEnum from "../../shared/business/shared/person/person.enum";
import { IPhoneNumber } from "../../shared/business/shared/phone/phone-number.interface";
import SocketsEnum from "../../shared/business/sockets/sockets.enum";
import TagsEnum from "../../shared/business/tags/tags.enum";
import { ITag } from "../../shared/business/tags/tags.interface";
import Urls from "../../shared/common/routes-app/routes-app";
import { sortArray } from "../../shared/utils/array/array-functions";
import { createTableState } from "../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../shared/utils/table/table-state.interface";
import {
  FilesUploadsTable,
  IFilesUploadsTableRefProps,
} from "../files-uploads/FilesUploadsTable";
import { useFindTagsByType } from "../tags/useFindTagsByType";
import { DownloadCustomersDrawer } from "./components/DownloadCustomersDrawer/DownloadCustomersDrawer";
import { useFindCustomersByOwnerOfUserTableState } from "./useFindCustomersByOwnerOfUserTableState";

export default function CustomersPage() {
  const { user } = useAuthData();
  const { t } = useLanguageData()!;

  const { usage } = useFeaturesUsage();

  const { socket } = useSocketData();

  const router: AppRouterInstance = useRouter();

  // The customer a fast sale is being made for; one drawer serves every row.
  const [fastSaleCustomer, setFastSaleCustomer] = useState<ICustomer | null>(
    null,
  );

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<ICustomer> | undefined
  >(createTableState({ sort: { field: "createdAt", order: "ascend" } }));

  const {
    isLoading,
    customers,
    total,
    fetchFindCustomersByOwnerOfUserTableState,
  } = useFindCustomersByOwnerOfUserTableState(tableStateRequest);

  const [isUploadFilesDrawerOpen, setIsUploadFilesDrawerOpen] =
    useState<boolean>(false);

  const [isDownloadCustomersDrawerOpen, setIsDownloadCustomersDrawerOpen] =
    useState<boolean>(false);

  const { tags, isLoading: isLoadingTags } = useFindTagsByType(
    TagsEnum.Type.CUSTOMER,
  );

  const filesUploadsTableRef: RefObject<IFilesUploadsTableRefProps> =
    useRef<IFilesUploadsTableRefProps>(null);

  useEffect(() => {
    if (socket && filesUploadsTableRef && user) {
      socket.on(
        SocketsEnum.EventNames.RESPONSE_UPLOAD_CUSTOMERS_FILE_TO_USER(user._id),
        async () => {
          await filesUploadsTableRef?.current?.fetchFindFilesUploadsByUserTableState();
          await fetchFindCustomersByOwnerOfUserTableState();
        },
      );

      return () => {
        socket.off(
          SocketsEnum.EventNames.RESPONSE_UPLOAD_CUSTOMERS_FILE_TO_USER(
            user._id,
          ),
        );
      };
    }
  }, [socket, filesUploadsTableRef, user]);

  if (isLoadingTags) {
    return <LoadingFull />;
  }

  const tagsSort: ITag[] = sortArray(tags, "name");

  return (
    <Layout
      subtitle={t("customers.manageMyCustomers")}
      title={t("customers.title")}
      hasBackButton
    >
      <Card
        title={t("customers.title")}
        className="h-min-80 mt-5"
        extra={
          <>
            <Button
              type="primary"
              onClick={() => setIsDownloadCustomersDrawerOpen(true)}
              className="mr-2"
              icon={<DownloadOutlined />}
            >
              {t("common.download")}
            </Button>

            <Button
              type="primary"
              onClick={() => setIsUploadFilesDrawerOpen(true)}
              disabled={isFeatureLimitReached(usage, "customers")}
              className="mr-2"
              icon={<UploadOutlined />}
            >
              {t("common.upload")}
            </Button>

            <Button
              type="primary"
              onClick={() => router.push(Urls.NEW_CUSTOMER)}
              disabled={isFeatureLimitReached(usage, "customers")}
              icon={<PlusOutlined />}
            >
              {t("customers.newCustomer")}
            </Button>
          </>
        }
      >
        <div className="flex justify-end mb-2">
          <FeatureUsageBadge feature="customers" usage={usage?.["customers"]} />
        </div>

        <TableCustomAntd2<ICustomer>
          rowKey={"_id"}
          dataSource={customers}
          scroll={{ x: "max-content" }}
          columns={[
            {
              title: "#",
              dataIndex: "avatar",
              key: "avatar",
              align: "center",
              render: (avatar: string | null) => (
                <ImageOrDefault src={avatar} width={50} />
              ),
            },
            {
              title: t("common.name"),
              dataIndex: "name",
              key: "name",
              align: "center",
              sorter: true,
              ...getColumnTextSearchProps<ICustomer>(
                t,
                t("customers.filterName"),
              ),
              render: (name: string | null, customer: ICustomer) => {
                const identifiers = [
                  { label: t("common.cpf"), value: customer.cpf },
                  { label: t("common.cnpj"), value: customer.cnpj },
                  { label: t("common.idNumber"), value: customer.idNumber },
                ].filter((identifier) => !!identifier.value?.trim());

                return (
                  <div className="flex flex-col items-center">
                    <span>{name || "-"}</span>

                    {identifiers.length > 0 && (
                      <span className="text-[11px] leading-tight italic text-gray-400 dark:text-gray-500">
                        {identifiers.map((identifier, index) => (
                          <Fragment key={identifier.label}>
                            {index > 0 && " | "}
                            <Tooltip title={identifier.label}>
                              <span className="cursor-help">
                                {identifier.value}
                              </span>
                            </Tooltip>
                          </Fragment>
                        ))}
                      </span>
                    )}
                  </div>
                );
              },
            },
            {
              title: t("customers.uniqName"),
              dataIndex: "uniqName",
              key: "uniqName",
              sorter: true,
              align: "center",
              ...getColumnTextSearchProps<ICustomer>(
                t,
                t("customers.filterUniqName"),
              ),
            },
            {
              title: t("common.email"),
              dataIndex: "email",
              key: "email",
              sorter: true,
              align: "center",
              ...getColumnTextSearchProps<ICustomer>(
                t,
                t("customers.filterEmail"),
              ),
              render: (email: string) => (
                <a href={`mailto:${email}`} className="text-blue-500">
                  {email}
                </a>
              ),
            },
            {
              title: t("profile.phoneNumbers"),
              dataIndex: "phoneNumbers",
              key: "phoneNumbers",
              align: "center",
              render: (phoneNumbers: IPhoneNumber[]) => (
                <PhoneNumbersTag phoneNumbers={phoneNumbers} />
              ),
            },
            {
              title: t("customers.gender"),
              dataIndex: "gender",
              key: "gender",
              align: "center",
              filters: Object.keys(PersonEnum.Gender).map((gender: string) => ({
                text: t(PersonEnum.GenderLabels[gender as PersonEnum.Gender]),
                value: gender,
              })),
              render: (gender: PersonEnum.Gender | null) => (
                <Tag
                  color={
                    PersonEnum.GenderColors[gender ?? PersonEnum.Gender.OTHER]
                  }
                >
                  {t(
                    PersonEnum.GenderLabels[gender ?? PersonEnum.Gender.OTHER],
                  )}
                </Tag>
              ),
            },
            {
              title: t("tags.title"),
              dataIndex: "tagsIds",
              key: "tagsIds",
              filters: tagsSort.map((tag: ITag) => ({
                text: tag.name,
                value: tag._id,
              })),
              align: "center",
              render: (tagsIds: string[]) => (
                <TagTagsCustomAntd tags={tagsSort} tagsIds={tagsIds} />
              ),
            },
            {
              title: t("common.actions"),
              dataIndex: "action",
              key: "action",
              align: "center",
              fixed: "right",
              render: (_: any, customer: ICustomer) => {
                return (
                  <Space>
                    <Tooltip title={t("customers.editCustomer")}>
                      <Button
                        type="success"
                        onClick={() =>
                          router.push(
                            Urls.EDIT_CUSTOMER.replace(
                              ":customerId",
                              customer._id,
                            ),
                          )
                        }
                        icon={<EditOutlined />}
                      />
                    </Tooltip>

                    <Tooltip title={t("customers.goToCustomer")}>
                      <Button
                        type="default"
                        onClick={() =>
                          router.push(
                            Urls.CUSTOMER.replace(":customerId", customer._id),
                          )
                        }
                        icon={<EnterOutlined />}
                      />
                    </Tooltip>

                    <Tooltip title={t("sales.fastSale")}>
                      <Button
                        className="!border-amber-500 !bg-amber-500 !text-white hover:!bg-amber-400"
                        onClick={() => setFastSaleCustomer(customer)}
                        icon={<ThunderboltOutlined />}
                      />
                    </Tooltip>

                    <Tooltip title={t("sales.createSale")}>
                      <Button
                        type="primary"
                        onClick={() =>
                          router.push(
                            Urls.SALES_CREATE_BY_CUSTOMER.replace(
                              ":customerId",
                              customer._id,
                            ),
                          )
                        }
                        icon={<ShoppingCartOutlined />}
                      />
                    </Tooltip>
                  </Space>
                );
              },
            },
          ]}
          search={{ placeholder: t("customers.searchCustomers") }}
          loading={isLoading}
          tableStateRequest={tableStateRequest}
          setTableStateRequest={setTableStateRequest}
          total={total}
        />
      </Card>

      <UploadFilesDrawer
        width={"70%"}
        isOpen={isUploadFilesDrawerOpen}
        onClose={() => setIsUploadFilesDrawerOpen(false)}
        onUploadFiles={async (formData: FormData) => {
          await serviceMethodsInstance.customersServiceMethods.uploadCustomers(
            formData,
          );

          await filesUploadsTableRef?.current?.fetchFindFilesUploadsByUserTableState();
        }}
        downloadFileName="customers/social-prices-customers-template.xlsx"
        accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        title={t("customers.uploadCustomers")}
      >
        <FilesUploadsTable
          type={FilesUploadsEnum.Type.UPLOAD_CUSTOMERS}
          ref={filesUploadsTableRef}
        />
      </UploadFilesDrawer>

      <DownloadCustomersDrawer
        isOpen={isDownloadCustomersDrawerOpen}
        onClose={() => setIsDownloadCustomersDrawerOpen(false)}
        title={t("customers.downloadCustomers")}
        tags={tagsSort}
      />
      <FastSaleDrawer
        key={fastSaleCustomer?._id ?? "none"}
        open={!!fastSaleCustomer}
        onClose={() => setFastSaleCustomer(null)}
        initialCustomer={fastSaleCustomer}
      />
    </Layout>
  );
}
