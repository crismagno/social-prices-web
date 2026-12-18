import { useState } from 'react';

import {
  Button,
  Card,
  Col,
  Drawer,
  Row,
  Select,
} from 'antd';
import {
  SubmitHandler,
  useForm,
} from 'react-hook-form';
import { z } from 'zod';

import { DownloadOutlined } from '@ant-design/icons';
import { zodResolver } from '@hookform/resolvers/zod';

import handleClientError
  from '../../../../components/common/HandleClientError/HandleClientError';
import {
  TagTagCustomAntd,
} from '../../../../components/common/TagTagCustomAntd/TagTagCustomAntd';
import {
  InputCustomAntd,
} from '../../../../components/custom/antd/InputCustomAntd/InputCustomAntd';
import {
  SelectCustomAntd,
} from '../../../../components/custom/antd/SelectCustomAntd/SelectCustomAntd';
import useLanguageData from '../../../../data/context/language/useLanguageData';
import {
  serviceMethodsInstance,
} from '../../../../services/social-prices-api/service-methods';
import CustomersEnum
  from '../../../../shared/business/customers/customers.enum';
import {
  IFiltersDownloadCustomers,
} from '../../../../shared/business/customers/customers.type';
import PersonEnum from '../../../../shared/business/shared/person/person.enum';
import { IStore } from '../../../../shared/business/stores/stores.interface';
import { ITag } from '../../../../shared/business/tags/tags.interface';
import TableStateEnum from '../../../../shared/utils/table/table-state.enum';
import { useFindStoresByUser } from '../../../stores/useFindStoresByUser';

const formSchema = z.object({
  search: z.string().nullable(),
  gender: z.string().nullable(),
  tagsIds: z.array(z.string()),
  storeIds: z.array(z.string()),
  sortField: z.string().nullable(),
  sortOrder: z.string().nullable(),
});

type TFormSchema = z.infer<typeof formSchema>;

interface Props {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  width?: string | number;
  tags: ITag[];
}

export const DownloadCustomersDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  title,
  width = "50%",
  tags = [],
}) => {
  const { t } = useLanguageData()!;
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const { stores } = useFindStoresByUser();

  const {
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<TFormSchema>({
    values: {
      gender: null,
      search: null,
      tagsIds: [],
      storeIds: [],
      sortField: CustomersEnum.SortField.createdAt,
      sortOrder: TableStateEnum.SortOrder.ascend,
    },
    resolver: zodResolver(formSchema),
  });

  const onSubmit: SubmitHandler<TFormSchema> = async (data: TFormSchema) => {
    try {
      setIsDownloading(true);

      const response: Buffer =
        await serviceMethodsInstance.customersServiceMethods.downloadCustomers(
          data as IFiltersDownloadCustomers
        );

      const url: string = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "fileDownloadCustomers.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Drawer title={title} onClose={onClose} open={isOpen} width={width}>
      <Card title={t("common.filter")}>
        <Row>
          <Col xs={24} sm={12}>
            <InputCustomAntd
              controller={{ control, name: "search" }}
              label={t("common.search")}
              placeholder={t("customers.searchCustomers")}
              errorMessage={errors.search?.message}
              maxLength={200}
              allowClear
            />
          </Col>

          <Col xs={24} sm={12}>
            <SelectCustomAntd
              controller={{ control, name: "tagsIds" }}
              label={t("tags.title")}
              errorMessage={errors.tagsIds?.message}
              placeholder={t("tags.selectTags")}
              mode="multiple"
              allowClear
            >
              {tags.map((tag: ITag) => (
                <Select.Option key={tag._id} value={tag._id}>
                  <TagTagCustomAntd tag={tag} useTag={false} />
                </Select.Option>
              ))}
            </SelectCustomAntd>
          </Col>

          <Col xs={24} sm={12}>
            <SelectCustomAntd
              controller={{ control, name: "storeIds" }}
              label={t("customers.stores")}
              errorMessage={errors.storeIds?.message}
              placeholder={t("customers.selectStores")}
              mode="multiple"
              allowClear
            >
              {stores.map((store: IStore) => (
                <Select.Option key={store._id} value={store._id}>
                  {store.name}
                </Select.Option>
              ))}
            </SelectCustomAntd>
          </Col>

          <Col xs={24} sm={8}>
            <SelectCustomAntd
              controller={{ control, name: "gender" }}
              label={t("customers.gender")}
              errorMessage={errors.gender?.message}
            >
              <Select.Option key={"SELECT_ALL"} value={null}>
                {t("common.select")}
              </Select.Option>
              {Object.keys(PersonEnum.Gender).map((gender: string) => (
                <Select.Option key={gender} value={gender}>
                  {t(PersonEnum.GenderLabels[gender as PersonEnum.Gender])}
                </Select.Option>
              ))}
            </SelectCustomAntd>
          </Col>

          <Col xs={24} sm={8}>
            <SelectCustomAntd
              controller={{ control, name: "sortField" }}
              label={t("customers.sortField")}
              errorMessage={errors.sortField?.message}
              placeholder={t("customers.selectSortField")}
            >
              {Object.keys(CustomersEnum.SortField).map((sortField: string) => (
                <Select.Option key={sortField} value={sortField}>
                  {t(CustomersEnum.SortFieldLabels[sortField as CustomersEnum.SortField])}
                </Select.Option>
              ))}
            </SelectCustomAntd>
          </Col>

          <Col xs={24} sm={8}>
            <SelectCustomAntd
              controller={{ control, name: "sortOrder" }}
              label={t("customers.sortOrder")}
              errorMessage={errors.sortOrder?.message}
              placeholder={t("customers.selectSortOrder")}
            >
              {Object.keys(TableStateEnum.SortOrder).map(
                (sortOrder: string) => (
                  <Select.Option key={sortOrder} value={sortOrder}>
                    {
                      TableStateEnum.SortOrderLabels[
                        sortOrder as TableStateEnum.SortOrder
                      ]
                    }
                  </Select.Option>
                )
              )}
            </SelectCustomAntd>
          </Col>
        </Row>
      </Card>

      <Button
        type="primary"
        onClick={handleSubmit(onSubmit)}
        icon={<DownloadOutlined />}
        className="mt-3 block w-full"
        loading={isDownloading}
        disabled={isDownloading}
      >
        {t("common.download")}
      </Button>
    </Drawer>
  );
};
