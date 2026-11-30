"use client";

import { useEffect, useRef, useState } from "react";

import { App } from "antd";
import { useRouter } from "next/navigation";

import Avatar from "../../components/common/Avatar/Avatar";
import ButtonCommon from "../../components/common/ButtonCommon/ButtonCommon";
import handleClientError from "../../components/common/HandleClientError/HandleClientError";
import HrCustom from "../../components/common/HrCustom/HrCustom";
import { Logo1 } from "../../components/common/Logo/Logo1";
import useAuthData from "../../data/context/auth/useAuthData";
import useLanguageData from "../../data/context/language/useLanguageData";
import useForceRedirect from "../../hooks/useForceRedirect/useForceRedirect";
import Urls from "../../shared/common/routes-app/routes-app";

export default function ValidateSignInEmployeeCodePage() {
  useForceRedirect(Urls.VALIDATE_SIGN_IN_EMPLOYEE_CODE);

  const { employee, validateSignInEmployeeCode, setUser } = useAuthData();

  const { message } = App.useApp();
  const { t } = useLanguageData();

  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [codeValue, setCodeValue] = useState<string>("");

  const inputRef = useRef<any>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleValidateSignInCode = async (event: any) => {
    event.preventDefault();

    try {
      setIsSubmitting(true);

      if (!codeValue.trim()) {
        setCodeValue("");

        message.warning(t("auth.pleaseFillCodeValue"));

        return;
      }

      const isCodeValueValid: boolean =
        await validateSignInEmployeeCode(codeValue);

      if (!isCodeValueValid) {
        message.error(t("auth.codeInvalid"));
      }
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsSubmitting(false);
      inputRef.current?.focus();
    }
  };

  return (
    <form
      onSubmit={handleValidateSignInCode}
      className="h-screen w-screen flex flex-col justify-between items-center 
        bg-gradient-to-r from-green-100 to-slate-200 dark:from-ink-925 dark:to-ink-850"
    >
      <div />

      <div className="flex flex-col justify-center items-center lg:w-1/4 md:w-1/2">
        <div
          className="flex flex-col justify-center items-center w-full h-full
          p-3 shadow-2xl bg-white rounded-lg"
        >
          <Avatar src={employee?.avatar} alt="Image logo" width={100} />

          <span className="text-xs text-center mt-1">{employee?.username}</span>

          <span className="text-xs text-center mt-1">{employee?.email}</span>

          <span className="text-lg text-center mt-4">
            {t("auth.signInCode")}
          </span>

          <input
            ref={inputRef}
            value={codeValue}
            onChange={(e) => setCodeValue(e.target.value)}
            placeholder={t("auth.typeYourCodeHere")}
            className="px-4 py-3 bg-gray-100 rounded-lg mt-8 w-full
              focus:bg-white focus:border-blue-100
              transition-all text-lg text-center"
            disabled={isSubmitting}
          />

          <ButtonCommon
            color="success"
            className="justify-center items-center py-2 rounded-md mt-5 w-full"
            onClick={handleValidateSignInCode}
            disabled={isSubmitting}
            loading={{
              isLoading: isSubmitting,
              height: 30,
              width: 30,
            }}
          >
            {t("auth.send")}
          </ButtonCommon>
        </div>

        <HrCustom className="my-6" />

        <ButtonCommon
          color="success"
          className="text-sm rounded-2xl px-4"
          onClick={() => {
            setUser(null);
            router.push(Urls.LOGIN_EMPLOYEE);
          }}
          type="button"
          disabled={isSubmitting}
        >
          {t("auth.goToLogin")}
        </ButtonCommon>
      </div>

      <footer>
        <Logo1 size={50} />
      </footer>
    </form>
  );
}
