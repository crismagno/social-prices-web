import { useCallback, useEffect, useState } from "react";

import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IDiscount } from "../../shared/business/discounts/discounts.interface";

/** Every discount of who is signed in, on or off. */
export const useFindDiscountsByUser = (): {
  isLoading: boolean;
  discounts: IDiscount[];
  fetchFindDiscountsByUser: () => Promise<void>;
} => {
  const [discounts, setDiscounts] = useState<IDiscount[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFindDiscountsByUser = useCallback(async () => {
    try {
      setIsLoading(true);

      setDiscounts(
        await serviceMethodsInstance.discountsServiceMethods.findByUser(),
      );
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFindDiscountsByUser();
  }, [fetchFindDiscountsByUser]);

  return {
    isLoading,
    discounts,
    fetchFindDiscountsByUser,
  };
};
