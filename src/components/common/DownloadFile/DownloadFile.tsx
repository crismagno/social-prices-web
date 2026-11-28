import React, { useState } from "react";

import { Button, ButtonProps } from "antd";

import { DownloadOutlined } from "@ant-design/icons";

import useLanguageData from "../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import handleClientError from "../HandleClientError/HandleClientError";

interface Props {
  btnProps?: ButtonProps;
  btnLabel?: string;
  filename: string;
}
export const DownloadFile: React.FC<Props> = ({
  btnProps,
  btnLabel,
  filename,
}) => {
  const { t } = useLanguageData();
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const handleDownloadFile = async () => {
    try {
      setIsDownloading(true);

      const response: Buffer =
        await serviceMethodsInstance.filesServiceMethods.download(filename);

      const url: string = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement("a");
      link.href = url;
      // Saved under its own name, without the folder it is kept in.
      link.setAttribute("download", filename.split("/").pop() ?? filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <>
      <Button
        onClick={handleDownloadFile}
        loading={isDownloading}
        icon={<DownloadOutlined />}
        {...btnProps}
      >
        {btnLabel ?? t("common.download")}
      </Button>
    </>
  );
};
