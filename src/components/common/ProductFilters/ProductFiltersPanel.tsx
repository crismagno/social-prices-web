import {
  Button,
  Col,
  ColorPicker,
  DatePicker,
  Input,
  InputNumber,
  Row,
  Select,
} from "antd";

import useLanguageData from "../../../data/context/language/useLanguageData";
import { ICategory } from "../../../shared/business/categories/categories.interface";
import { ITag } from "../../../shared/business/tags/tags.interface";
import { sortArray } from "../../../shared/utils/array/array-functions";
import { TagCategoryCustomAntd } from "../TagCategoryCustomAntd/TagCategoryCustomAntd";
import { TagTagCustomAntd } from "../TagTagCustomAntd/TagTagCustomAntd";
import { DIMENSION_FIELDS, IProductFilters } from "./product-filters";

interface Props {
  filters: IProductFilters;
  onChange: (changes: Partial<IProductFilters>) => void;
  onClear: () => void;
  // Given, they add the category and tag filters to the panel.
  categories?: ICategory[];
  tags?: ITag[];
  // Whether the active / inactive filter is offered.
  showActive?: boolean;
  // For narrow containers, where the page's breakpoints say nothing.
  compact?: boolean;
}

export const ProductFiltersPanel: React.FC<Props> = ({
  filters,
  onChange,
  onClear,
  categories,
  tags,
  showActive = false,
  compact = false,
}) => {
  const { t } = useLanguageData();

  const col = (xs: number, md: number, compactSpan: number) =>
    compact ? { span: compactSpan } : { xs, md };

  return (
    <Row gutter={[4, 4]} className="mt-1">
      {categories && (
        <Col {...col(24, 12, 24)}>
          <Select
            allowClear
            mode="multiple"
            value={filters.categoriesIds}
            onChange={(categoriesIds: string[]) => onChange({ categoriesIds })}
            placeholder={t("sales.filterByCategories")}
            style={{ width: "100%" }}
          >
            {categories.map((category: ICategory) => (
              <Select.Option key={category._id} value={category._id}>
                <TagCategoryCustomAntd category={category} useTag={false} />
              </Select.Option>
            ))}
          </Select>
        </Col>
      )}

      {tags && (
        <Col {...col(24, 12, 24)}>
          <Select
            allowClear
            mode="multiple"
            value={filters.tagsIds}
            onChange={(tagsIds: string[]) => onChange({ tagsIds })}
            placeholder={t("sales.filterByTags")}
            style={{ width: "100%" }}
          >
            {sortArray(tags, "name").map((tag: ITag) => (
              <Select.Option key={tag._id} value={tag._id}>
                <TagTagCustomAntd tag={tag} useTag={false} />
              </Select.Option>
            ))}
          </Select>
        </Col>
      )}

      {showActive && (
        <Col {...col(24, 8, 24)}>
          <Select
            value={filters.isActive}
            onChange={(isActive: boolean | null) =>
              onChange({ isActive: isActive ?? null })
            }
            style={{ width: "100%" }}
          >
            <Select.Option key={"BOTH"} value={null}>
              {`${t("sales.filterByActive")}: ${t("sales.both")}`}
            </Select.Option>

            <Select.Option key={"ACTIVE"} value={true}>
              {t("common.active")}
            </Select.Option>

            <Select.Option key={"INACTIVE"} value={false}>
              {t("common.inactive")}
            </Select.Option>
          </Select>
        </Col>
      )}

      <Col {...col(24, 8, 12)}>
        <Input
          allowClear
          value={filters.brand}
          onChange={(event) => onChange({ brand: event.target.value })}
          placeholder={t("sales.filterByBrand")}
        />
      </Col>

      <Col {...col(24, 8, 12)}>
        <Input
          allowClear
          value={filters.location}
          onChange={(event) => onChange({ location: event.target.value })}
          placeholder={t("sales.filterByLocation")}
        />
      </Col>

      <Col {...col(24, 8, 24)}>
        <Select
          allowClear
          value={filters.inStock}
          onChange={(inStock: boolean | undefined) =>
            onChange({ inStock: inStock ?? null })
          }
          placeholder={t("sales.filterByStock")}
          style={{ width: "100%" }}
        >
          <Select.Option key={"IN_STOCK"} value={true}>
            {t("sales.inStock")}
          </Select.Option>

          <Select.Option key={"OUT_OF_STOCK"} value={false}>
            {t("sales.outOfStock")}
          </Select.Option>
        </Select>
      </Col>

      <Col {...col(12, 6, 12)}>
        <InputNumber
          min={0}
          value={filters.priceMin}
          onChange={(priceMin: number | null) => onChange({ priceMin })}
          placeholder={t("sales.filterByPriceMin")}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(12, 6, 12)}>
        <InputNumber
          min={0}
          value={filters.priceMax}
          onChange={(priceMax: number | null) => onChange({ priceMax })}
          placeholder={t("sales.filterByPriceMax")}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(12, 6, 12)}>
        <InputNumber
          min={1800}
          max={2200}
          precision={0}
          value={filters.year}
          onChange={(year: number | null) => onChange({ year })}
          placeholder={t("sales.filterByYear")}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(12, 6, 12)}>
        <ColorPicker
          allowClear
          showText={() => t("products.colors")}
          value={filters.color}
          onChange={(color) =>
            onChange({
              color: color.cleared ? null : color.toHexString(),
            })
          }
        />
      </Col>

      <Col {...col(24, 8, 12)}>
        <Input
          allowClear
          value={filters.size}
          onChange={(event) => onChange({ size: event.target.value })}
          placeholder={t("products.size")}
        />
      </Col>

      <Col {...col(24, 8, 12)}>
        <Select
          allowClear
          value={filters.dimension}
          onChange={(dimension: string | undefined) =>
            onChange({ dimension: dimension ?? null })
          }
          placeholder={t("products.dimensions")}
          style={{ width: "100%" }}
        >
          {DIMENSION_FIELDS.map((dimension: string) => (
            <Select.Option key={dimension} value={dimension}>
              {t(`products.${dimension}`)}
            </Select.Option>
          ))}
        </Select>
      </Col>

      <Col {...col(12, 4, 12)}>
        <InputNumber
          min={0}
          disabled={filters.dimension === null}
          value={filters.dimensionMin}
          onChange={(dimensionMin: number | null) => onChange({ dimensionMin })}
          placeholder={t("sales.filterMin")}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(12, 4, 12)}>
        <InputNumber
          min={0}
          disabled={filters.dimension === null}
          value={filters.dimensionMax}
          onChange={(dimensionMax: number | null) => onChange({ dimensionMax })}
          placeholder={t("sales.filterMax")}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(24, 12, 24)}>
        <DatePicker.RangePicker
          allowEmpty={[true, true]}
          value={filters.releaseDate}
          onChange={(releaseDate) => onChange({ releaseDate })}
          placeholder={[
            `${t("products.releaseDate")} ≥`,
            `${t("products.releaseDate")} ≤`,
          ]}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(24, 12, 24)}>
        <DatePicker.RangePicker
          allowEmpty={[true, true]}
          value={filters.expirationDate}
          onChange={(expirationDate) => onChange({ expirationDate })}
          placeholder={[
            `${t("products.expirationDate")} ≥`,
            `${t("products.expirationDate")} ≤`,
          ]}
          style={{ width: "100%" }}
        />
      </Col>

      <Col {...col(12, 9, 12)}>
        <Input
          allowClear
          value={filters.dynamicFieldName}
          onChange={(event) =>
            onChange({ dynamicFieldName: event.target.value })
          }
          placeholder={t("sales.filterByDynamicFieldName")}
        />
      </Col>

      <Col {...col(12, 9, 12)}>
        <Input
          allowClear
          value={filters.dynamicFieldValue}
          onChange={(event) =>
            onChange({ dynamicFieldValue: event.target.value })
          }
          placeholder={t("sales.filterByDynamicFieldValue")}
        />
      </Col>

      <Col {...col(24, 6, 24)} className="flex justify-end">
        <Button onClick={onClear}>{t("sales.clearFilters")}</Button>
      </Col>
    </Row>
  );
};
