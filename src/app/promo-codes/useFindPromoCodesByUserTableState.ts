import { useCallback, useEffect, useState } from "react";

import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IPromoCode } from "../../shared/business/promo-codes/promo-codes.interface";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../shared/utils/table/table-state.interface";

export const useFindPromoCodesByUserTableState = (
  tableState?: ITableStateRequest<IPromoCode>,
): {
  isLoading: boolean;
  promoCodes: IPromoCode[];
  total: number;
  fetchFindPromoCodesByUserTableState: () => Promise<void>;
} => {
  const [promoCodes, setPromoCodes] = useState<IPromoCode[]>([]);

  const [total, setTotal] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFindPromoCodesByUserTableState = useCallback(async () => {
    try {
      setIsLoading(true);

      const response: ITableStateResponse<IPromoCode[]> =
        await serviceMethodsInstance.promoCodesServiceMethods.findByUserTableState(
          tableState,
        );

      setPromoCodes(response.data);
      setTotal(response.total);
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsLoading(false);
    }
  }, [tableState]);

  useEffect(() => {
    fetchFindPromoCodesByUserTableState();
  }, [fetchFindPromoCodesByUserTableState]);

  return {
    isLoading,
    total,
    promoCodes,
    fetchFindPromoCodesByUserTableState,
  };
};
