import Urls from "../routes-app/routes-app";

// Screens outside the panel (sign in, sign out, code validation, password
// recovery) are always light, whatever theme the user picked inside the panel.
export const LIGHT_ONLY_PATHS: string[] = [
  Urls.LOGIN,
  Urls.LOGIN_EMPLOYEE,
  Urls.LOGOUT,
  Urls.VALIDATE_SIGN_IN_CODE,
  Urls.VALIDATE_SIGN_IN_EMPLOYEE_CODE,
  Urls.RECOVER_PASSWORD,
  Urls.UPDATE_EMAIL,
  Urls.MANAGER_LOGIN,
  Urls.MANAGER_LOGOUT,
  Urls.MANAGER_VALIDATE_SIGN_IN_CODE,
  Urls.MANAGER_RECOVER_PASSWORD,
];

export const isLightOnlyPath = (pathname: string | null): boolean =>
  !!pathname && LIGHT_ONLY_PATHS.includes(pathname);
