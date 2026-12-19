import { useCallback, useEffect, useState } from "react";

import handleClientError from "../../../components/common/HandleClientError/HandleClientError";
import {
  ITableStateRequest,
  ITableStateResponse,
} from "../../utils/table/table-state.interface";

/** The rules of one kind (shipping or tax) as their grid asks for them. */
export const useChargeRulesTableState = <T>(
  find: (
    tableState?: ITableStateRequest<T>,
  ) => Promise<ITableStateResponse<T[]>>,
  tableState?: ITableStateRequest<T>,
): {
  isLoading: boolean;
  rules: T[];
  total: number;
  fetchRules: () => Promise<void>;
} => {
  const [rules, setRules] = useState<T[]>([]);

  const [total, setTotal] = useState<number>(0);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchRules = useCallback(async () => {
    try {
      setIsLoading(true);

      const response: ITableStateResponse<T[]> = await find(tableState);

      setRules(response.data);

      setTotal(response.total);
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsLoading(false);
    }
    // `find` is a method of the services singleton: it never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableState]);

  useEffect(() => {
    fetchRules();
  }, [fetchRules]);

  return { isLoading, rules, total, fetchRules };
};
