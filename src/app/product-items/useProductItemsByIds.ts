import { useEffect, useRef, useState } from "react";

import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IProductItem } from "../../shared/business/product-items/product-items.interface";
import { createTableState } from "../../shared/utils/table/table-state";

// The product items behind a list of ids, asked once per id and kept while the
// component lives. An id that is unknown or fails to load is simply left out.
export const useProductItemsByIds = (
  ids: string[],
): Record<string, IProductItem> => {
  const cacheRef = useRef<Record<string, IProductItem>>({});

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
        const response =
          await serviceMethodsInstance.productItemsServiceMethods.findByUserTableState(
            createTableState<IProductItem>({
              filters: { productItemIds: missingIds } as any,
              pagination: {
                current: 1,
                pageSize: missingIds.length,
                total: 0,
                skip: 0,
              },
            }),
          );

        if (isCancelled) {
          return;
        }

        response.data.forEach((productItem: IProductItem) => {
          cacheRef.current[productItem._id] = productItem;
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
