import { useCallback, useEffect, useState } from "react";

import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IPromoCode } from "../../shared/business/promo-codes/promo-codes.interface";

export const useFindPromoCodeById = (
  promoCodeId?: string,
): {
  isLoading: boolean;
  promoCode: IPromoCode | null;
} => {
  const [promoCode, setPromoCode] = useState<IPromoCode | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchFindPromoCodeById = useCallback(async () => {
    // Without an id the drawer is for a new rule: the last one read must go.
    if (!promoCodeId) {
      setPromoCode(null);

      return;
    }

    try {
      setIsLoading(true);

      const response: IPromoCode | null =
        await serviceMethodsInstance.promoCodesServiceMethods.findById(
          promoCodeId,
        );

      setPromoCode(response);
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsLoading(false);
    }
  }, [promoCodeId]);

  useEffect(() => {
    fetchFindPromoCodeById();
  }, [fetchFindPromoCodeById]);

  return {
    isLoading,
    promoCode,
  };
};
