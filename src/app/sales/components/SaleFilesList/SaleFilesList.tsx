"use client";

import "./styles.scss";

import React, { useEffect, useState } from "react";

import useLanguageData from "../../../../data/context/language/useLanguageData";

import { Empty, Upload, UploadFile } from "antd";
import { map } from "lodash";

import { ISale } from "../../../../shared/business/sales/sale.interface";
import { useUploadFilePreview } from "../../../../components/common/FilePreview/useUploadFilePreview";
import { isImageFile } from "../../../../shared/utils/images/images-helper";
import { getImageUrl } from "../../../../shared/utils/images/images-url";
import ImagesEnum from "../../../../shared/utils/images/images.enum";

interface Props {
  sale: ISale | null;
}

export const SaleFilesList: React.FC<Props> = ({ sale }) => {
  const { t } = useLanguageData();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const { onPreview, previewModal } = useUploadFilePreview();

  useEffect(() => {
    if (sale?.filesUrl?.length) {
      const saleFilesUrlToFileList: UploadFile[] = map(
        sale.filesUrl,
        (fileUrl: string, index: number): UploadFile => ({
          uid: `sale-file-${index}`,
          name: fileUrl,
          status: "done",
          url: getImageUrl(fileUrl),
        })
      );

      setFileList(saleFilesUrlToFileList);
    }
  }, [sale]);

  if (fileList.length === 0) {
    return (
      <div className="flex flex-col">
        <label>{t("sales.files")}</label>

        <Empty className="mt-2" description={t("sales.noFilesUploaded")} />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <label>{t("sales.files")}</label>

      <div className="mt-2">
        <Upload
          action="https://660d2bd96ddfa2943b33731c.mockapi.io/api/upload"
          listType="picture-card"
          fileList={fileList}
          onPreview={onPreview}
          isImageUrl={isImageFile}
          showUploadList={{ showRemoveIcon: false }}
          iconRender={(file) =>
            isImageFile(file) ? (
              <img
                src={getImageUrl(file.name)}
                alt={file.name}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src =
                    ImagesEnum.FilesNames.DefaultSaleImage;
                }}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="flex flex-col items-center justify-center h-full">
                <span className="text-4xl">📄</span>
              </div>
            )
          }
        ></Upload>
      </div>

      {previewModal}
    </div>
  );
};
