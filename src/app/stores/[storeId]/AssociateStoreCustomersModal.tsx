"use client";

import { Key, useState } from "react";

import { App, Button, Modal, Tag } from "antd";
import { includes } from "lodash";

import { PlusOutlined } from "@ant-design/icons";

import handleClientError from "../../../components/common/HandleClientError/HandleClientError";
import { ImageOrDefault } from "../../../components/common/ImageOrDefault/ImageOrDefault";
import TableCustomAntd2 from "../../../components/custom/antd/TableCustomAntd2/TableCustomAntd2";
import useLanguageData from "../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import { ICustomer } from "../../../shared/business/customers/customer.interface";
import { createTableState } from "../../../shared/utils/table/table-state";
import { ITableStateRequest } from "../../../shared/utils/table/table-state.interface";
import { useFindCustomersByOwnerOfUserTableState } from "../../customers/useFindCustomersByOwnerOfUserTableState";

interface Props {
  storeId: string;
  isOpen: boolean;
  onClose: () => void;
  /** Called after customers were added to the store. */
  onAssociated: () => void | Promise<void>;
}

const MODAL_WIDTH_PX: number = 720;

/** Picks, among all the user's customers, the ones to add to a store. */
export const AssociateStoreCustomersModal: React.FC<Props> = (props) => {
  const { t } = useLanguageData();

  return (
    <Modal
      title={t("stores.associateCustomersTitle")}
      open={props.isOpen}
      onCancel={props.onClose}
      width={MODAL_WIDTH_PX}
      footer={null}
      // The content only exists while open, so each opening starts clean and
      // nothing is fetched before it is needed.
      destroyOnClose
    >
      <AssociateStoreCustomers {...props} />
    </Modal>
  );
};

const AssociateStoreCustomers: React.FC<Props> = ({
  storeId,
  onClose,
  onAssociated,
}) => {
  const { t } = useLanguageData();

  const { message } = App.useApp();

  const [tableStateRequest, setTableStateRequest] = useState<
    ITableStateRequest<ICustomer> | undefined
  >(createTableState({ sort: { field: "name", order: "ascend" } }));

  const { customers, total, isLoading } =
    useFindCustomersByOwnerOfUserTableState(tableStateRequest);

  const [selectedCustomerIds, setSelectedCustomerIds] = useState<Key[]>([]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const isInStore = (customer: ICustomer): boolean =>
    includes(customer.storesIds, storeId);

  const handleAssociate = async () => {
    try {
      setIsSubmitting(true);

      await serviceMethodsInstance.customersServiceMethods.updateCustomersStore(
        {
          storeId,
          customerIds: selectedCustomerIds as string[],
          isAssociated: true,
        },
      );

      message.success(t("stores.customersAssociated"));

      await onAssociated();

      onClose();
    } catch (error) {
      handleClientError(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <TableCustomAntd2<ICustomer>
        rowKey={"_id"}
        size="small"
        dataSource={customers}
        loading={isLoading}
        tableStateRequest={tableStateRequest}
        setTableStateRequest={setTableStateRequest}
        total={total}
        search={{ placeholder: t("customers.searchCustomers") }}
        rowSelection={{
          selectedRowKeys: selectedCustomerIds,
          preserveSelectedRowKeys: true,
          onChange: setSelectedCustomerIds,
          getCheckboxProps: (customer: ICustomer) => ({
            disabled: isInStore(customer),
          }),
        }}
        columns={[
          {
            title: t("common.name"),
            dataIndex: "name",
            key: "name",
            sorter: true,
            render: (_: unknown, customer: ICustomer) => (
              <div className="flex items-center gap-3">
                <ImageOrDefault
                  src={customer.avatar}
                  width={40}
                  className="rounded-full"
                />

                <div className="flex flex-col min-w-0">
                  <span className="font-medium break-words">
                    {customer.name || "-"}
                  </span>

                  <span className="text-xs text-slate-500 dark:text-slate-400 break-all">
                    {customer.email}
                  </span>
                </div>
              </div>
            ),
          },
          {
            key: "inStore",
            align: "right",
            render: (_: unknown, customer: ICustomer) =>
              isInStore(customer) && (
                <Tag color="green" className="m-0">
                  {t("stores.alreadyInStore")}
                </Tag>
              ),
          },
        ]}
      />

      <div className="flex justify-end gap-2 mt-3">
        <Button onClick={onClose} disabled={isSubmitting}>
          {t("common.cancel")}
        </Button>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          disabled={!selectedCustomerIds.length}
          loading={isSubmitting}
          onClick={handleAssociate}
        >
          {t("stores.associateCustomers")}
          {selectedCustomerIds.length ? ` (${selectedCustomerIds.length})` : ""}
        </Button>
      </div>
    </div>
  );
};
