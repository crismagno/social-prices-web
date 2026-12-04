import { useEffect, useState } from "react";

import useAuthData from "../../data/context/auth/useAuthData";
import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { ICustomer } from "../../shared/business/customers/customer.interface";

/**
 * The customer the account chose, in the settings, to start a new sale with.
 * Null while it loads, when none was chosen and when it no longer exists.
 */
export const useDefaultSaleCustomer = (
  isEnabled: boolean = true,
): {
  customer: ICustomer | null;
  isLoading: boolean;
} => {
  const { user } = useAuthData();

  const defaultSaleCustomerId: string | null =
    user?.settings?.defaultSaleCustomerId ?? null;

  const [customer, setCustomer] = useState<ICustomer | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isEnabled || !defaultSaleCustomerId) {
      setCustomer(null);
      return;
    }

    let isCancelled: boolean = false;

    const fetchCustomer = async () => {
      try {
        setIsLoading(true);

        const response: ICustomer | null =
          await serviceMethodsInstance.customersServiceMethods.findById(
            defaultSaleCustomerId,
          );

        if (!isCancelled) {
          setCustomer(response ?? null);
        }
      } catch {
        // A default that can no longer be read must not get in the way of
        // the sale: it just starts without a customer.
        if (!isCancelled) {
          setCustomer(null);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchCustomer();

    return () => {
      isCancelled = true;
    };
  }, [isEnabled, defaultSaleCustomerId]);

  return { customer, isLoading };
};
