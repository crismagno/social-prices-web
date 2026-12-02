import { useEffect, useRef, useState } from "react";

import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IProduct } from "../../shared/business/products/products.interface";

// The products behind a list of ids, asked once per id and kept while the
// component lives. An id that is unknown or fails to load is simply left out.
export const useProductsByIds = (ids: string[]): Record<string, IProduct> => {
  const cacheRef = useRef<Record<string, IProduct>>({});

  const [, forceRender] = useState<number>(0);

  const idsKey: string = Array.from(new Set(ids)).sort().join(",");

  useEffect(() => {
    const missingIds: string[] = idsKey
      .split(",")
      .filter((id) => id && !(id in cacheRef.current));

    if (!missingIds.length) {
      return;
    }

    let isCancelled: boolean = false;

    (async () => {
      try {
        const found: IProduct[] =
          await serviceMethodsInstance.productsServiceMethods.findByIds(
            missingIds,
          );

        if (isCancelled) {
          return;
        }

        found.forEach((product: IProduct) => {
          cacheRef.current[product._id] = product;
        });

        forceRender((count: number) => count + 1);
      } catch {
        // Left out: the id shows in place of the name.
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [idsKey]);

  return cacheRef.current;
};
