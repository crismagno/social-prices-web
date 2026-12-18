"use client";

import { Children, ReactElement, cloneElement, useRef } from "react";

import { Upload } from "antd";
import type { RcFile, UploadFile, UploadProps } from "antd/es/upload";

import { TAspect } from "./ImageEditorModal";
import { useImageEditStep } from "./useImageEditStep";

interface Props {
  /** One Ant Design Upload: its pictures pass through the editor first. */
  children: ReactElement<UploadProps>;
  /** The shape the crop starts in. */
  initialAspect?: TAspect;
  /** The picture is shown round (avatar, logo): see ImageEditorModal. */
  isRound?: boolean;
}

// The screens send the files themselves, on save: the Upload only holds them.
// Without this it would post every picked file to its `action` URL.
const keepLocal: UploadProps["customRequest"] = ({ onSuccess }) => {
  setTimeout(() => onSuccess?.({}), 0);
};

/**
 * Wraps an Upload so every picture picked opens in the image editor before
 * the Upload gets it; the Upload's own checks still run on the edited file.
 */
const ImageEditUpload = ({
  children,
  initialAspect = "1:1",
  isRound = false,
}: Props) => {
  const { editIfImage, editor } = useImageEditStep(initialAspect, isRound);

  // The edited pictures, by the uid the Upload knows them by.
  const editedRef = useRef<Map<string, RcFile>>(new Map());

  const upload = Children.only(children);
  const ownCheck = upload.props.beforeUpload;
  const ownChange = upload.props.onChange;

  const beforeUpload: UploadProps["beforeUpload"] = async (file, fileList) => {
    const edited: File = await editIfImage(file);

    // The Upload knows a file by its uid: the edited one keeps it. Only the
    // uid is added: `lastModifiedDate` is read-only on a File, and writing it
    // throws — which the Upload swallows, going back to the picture as picked.
    const result: RcFile =
      edited === file
        ? file
        : (Object.assign(edited, { uid: file.uid }) as RcFile);

    if (result !== file) {
      editedRef.current.set(file.uid, result);
    }

    if (ownCheck) {
      const verdict = await ownCheck(result, fileList);

      if (verdict === false || verdict === Upload.LIST_IGNORE) {
        return verdict;
      }

      if (verdict instanceof Blob) {
        return verdict;
      }
    }

    return result;
  };

  // The Upload lists a file with the picture as it was picked in
  // `originFileObj`, and only swaps in what `beforeUpload` returned once its
  // request ends (never, when the check says false). The screens read
  // `originFileObj` to send and to preview, so the edited picture is put
  // there at once.
  const onChange: UploadProps["onChange"] = (info) => {
    const edited: Map<string, RcFile> = editedRef.current;

    const useEdited = (item: UploadFile): void => {
      const file: RcFile | undefined = edited.get(item.uid);

      if (file && item.originFileObj && item.originFileObj !== file) {
        item.originFileObj = file;
      }
    };

    info.fileList.forEach(useEdited);
    useEdited(info.file);

    // A file taken out of the list is forgotten.
    Array.from(edited.keys()).forEach((uid: string) => {
      if (!info.fileList.some((item: UploadFile) => item.uid === uid)) {
        edited.delete(uid);
      }
    });

    ownChange?.(info);
  };

  return (
    <>
      {cloneElement(upload, {
        beforeUpload,
        onChange,
        customRequest: upload.props.customRequest ?? keepLocal,
      })}
      {editor}
    </>
  );
};

export default ImageEditUpload;
