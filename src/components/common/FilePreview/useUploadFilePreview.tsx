import { useState } from "react";

import { UploadFile } from "antd";

import {
  getFileUrl,
  isImageFile,
} from "../../../shared/utils/images/images-helper";
import FilePreviewModal from "./FilePreviewModal";

interface IFilePreview {
  source: string | null;
  mimeType: string;
  name: string;
}

// The kind each file is shown as, by extension. Texts of any sort go as plain
// text: a browser downloads a CSV or a JSON put in a frame, and shows a text.
const MIME_TYPES_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain;charset=utf-8",
  json: "text/plain;charset=utf-8",
  csv: "text/plain;charset=utf-8",
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
};

const mimeTypeOf = (file: UploadFile): string => {
  const extension: string =
    (file.name || "").split("?")[0].split(".").pop()?.toLowerCase() ?? "";

  if (MIME_TYPES_BY_EXTENSION[extension]) {
    return MIME_TYPES_BY_EXTENSION[extension];
  }

  if (isImageFile(file)) {
    return "image/*";
  }

  return file.type ?? "";
};

const PLAIN_TEXT_MIME_TYPE: string = "text/plain;charset=utf-8";

// How much of a file is read to tell a text from a binary.
const TEXT_SNIFF_BYTES: number = 8192;

/**
 * Whether the file reads as text, whatever its extension: a text has no null
 * byte, and nearly every binary format has one early on.
 */
const isTextBlob = async (blob: Blob): Promise<boolean> => {
  const head: Uint8Array = new Uint8Array(
    await blob.slice(0, TEXT_SNIFF_BYTES).arrayBuffer(),
  );

  return head.length > 0 && !head.includes(0);
};

/**
 * The file's bytes: the picked file itself, or the stored one fetched. A
 * stored file is fetched so that it is shown in the page whatever way its
 * server would have the browser handle it.
 */
const fileBlobOf = async (file: UploadFile): Promise<Blob | null> => {
  if (file.originFileObj) {
    return file.originFileObj;
  }

  if (!file.url) {
    return null;
  }

  try {
    const response: Response = await fetch(file.url);

    return response.ok ? await response.blob() : null;
  } catch {
    return null;
  }
};

/**
 * The preview of a file of an upload list, in a modal on the page: what to
 * give the list as `onPreview`, and the modal to render beside it.
 */
export const useUploadFilePreview = (): {
  onPreview: (file: UploadFile) => Promise<void>;
  previewModal: React.ReactNode;
} => {
  const [preview, setPreview] = useState<IFilePreview | null>(null);

  const onPreview = async (file: UploadFile) => {
    const blob: Blob | null = await fileBlobOf(file);

    let mimeType: string = mimeTypeOf(file);

    // Any file that reads as text is shown as one: XML, Markdown, logs, code.
    const isKnown: boolean =
      /^(image|video|audio|text)\//.test(mimeType) ||
      mimeType === "application/pdf";

    if (!isKnown && blob && (await isTextBlob(blob))) {
      mimeType = PLAIN_TEXT_MIME_TYPE;
    }

    // The bytes under the kind the preview shows them as; without them (a
    // server that refuses the fetch), the file's own address.
    const source: string | null = blob
      ? URL.createObjectURL(
          // A picture keeps its own kind: an SVG is only drawn under it.
          isImageFile(file)
            ? blob
            : new Blob([blob], { type: mimeType || blob.type }),
        )
      : ((file.url || (await getFileUrl(file))) as string | null);

    setPreview({
      source,
      mimeType,
      name: (file.name || "").split("/").pop() ?? "",
    });
  };

  const closePreview = () => {
    if (preview?.source?.startsWith("blob:")) {
      URL.revokeObjectURL(preview.source);
    }

    setPreview(null);
  };

  const previewModal: React.ReactNode = (
    <FilePreviewModal
      open={!!preview}
      source={preview?.source ?? null}
      mimeType={preview?.mimeType ?? ""}
      name={preview?.name ?? ""}
      onClose={closePreview}
    />
  );

  return { onPreview, previewModal };
};
