import { useCallback, useEffect, useState } from "react";

import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IDiscount } from "../../shared/business/discounts/discounts.interface";

export const useFindDiscountById = (
  discountId?: string,
): {
  isLoading: boolean;
  discount: IDiscount | null;
} => {
  const [discount, setDiscount] = useState<IDiscount | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFindDiscountById = useCallback(async () => {
    // Without an id the drawer is for a new discount: the last one read must go.
    if (!discountId) {
      setDiscount(null);

      return;
    }

    try {
      setIsLoading(true);

      const response: IDiscount | null =
        await serviceMethodsInstance.discountsServiceMethods.findById(
          discountId,
        );

      setDiscount(response);
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsLoading(false);
    }
  }, [discountId]);

  useEffect(() => {
    fetchFindDiscountById();
  }, [fetchFindDiscountById]);

  return {
    isLoading,
    discount,
  };
};
