import { useEffect, useState } from "react";

import { serviceMethodsInstance } from "../../services/social-prices-api/service-methods";
import { IEmployee } from "../../shared/business/employees/employee.interface";

// Every employee of the account, unpaged: what a select of employees lists.
// Nothing is asked while `isEnabled` is false; a failure lists nobody.
export const useFindEmployeesByUser = (
  isEnabled: boolean = true,
): { employees: IEmployee[] } => {
  const [employees, setEmployees] = useState<IEmployee[]>([]);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    let isCancelled: boolean = false;

    (async () => {
      try {
        const found: IEmployee[] =
          await serviceMethodsInstance.employeesServiceMethods.findByUser();

        if (!isCancelled) {
          setEmployees(found);
        }
      } catch {
        // Left empty: the ids show in place of the names.
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [isEnabled]);

  return { employees };
};
