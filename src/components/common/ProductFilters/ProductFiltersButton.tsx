import { Badge, Button, Tooltip } from "antd";

import { FilterOutlined } from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";

interface Props {
  // How many filters are in use.
  count: number;
  isOpen: boolean;
  onClick?: () => void;
}

export const ProductFiltersButton: React.FC<Props> = ({
  count,
  isOpen,
  onClick,
}) => {
  const { t } = useLanguageData();

  return (
    <Tooltip title={t("sales.moreFilters")}>
      <Badge count={count} size="small">
        <Button
          type={isOpen ? "primary" : "default"}
          icon={<FilterOutlined />}
          aria-label={t("sales.moreFilters")}
          aria-expanded={isOpen}
          onClick={onClick}
        />
      </Badge>
    </Tooltip>
  );
};
