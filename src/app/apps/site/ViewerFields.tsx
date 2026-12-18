"use client";

import { useRef, useState } from "react";

import {
  Button,
  ColorPicker,
  Form,
  InputNumber,
  Segmented,
  Select,
  Space,
  Switch,
} from "antd";

import {
  DeleteOutlined,
  LeftOutlined,
  RightOutlined,
  UploadOutlined,
} from "@ant-design/icons";

import handleClientError from "../../../components/common/HandleClientError/HandleClientError";
import useLanguageData from "../../../data/context/language/useLanguageData";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import { IProduct } from "../../../shared/business/products/products.interface";
import {
  IStoreSiteViewer,
  VIEWER_LIMITS,
} from "../../../shared/business/store-sites/store-site-viewer";
import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import { getImageUrl } from "../../../shared/utils/images/images-url";
import ImageField from "./ImageField";

interface Props {
  viewer: IStoreSiteViewer;
  storeId: string;
  /** The store's products: their images can be shown instead of new ones. */
  products: IProduct[];
  /** A section has a height of its own; a canvas element is its box. */
  hasHeight?: boolean;
  /** Applied to the showcase as it is then: an upload may finish later. */
  onChange: (
    change: (viewer: IStoreSiteViewer) => Partial<IStoreSiteViewer>,
  ) => void;
}

const KEY = "storeSite.editor.builder.viewer";

const Mode = StoreSitesEnum.ViewerMode;

/** The images of a product, the main one first, none twice. */
const imagesOf = (product: IProduct): string[] =>
  Array.from(
    new Set(
      [product.mainUrl, ...(product.filesUrl ?? [])].filter(
        (url: string | null | undefined): url is string => !!url,
      ),
    ),
  );

/**
 * A 3D showcase in the panel: how it shows its thing (a card that tilts, a
 * spin of photos, a 3D model), what each of those needs, and how it behaves.
 */
const ViewerFields = ({
  viewer,
  storeId,
  products,
  hasHeight = true,
  onChange,
}: Props) => {
  const { t } = useLanguageData();

  const framesRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState<boolean>(false);

  const withImages: IProduct[] = products.filter(
    (product: IProduct) => imagesOf(product).length > 0,
  );

  // The images of a product fill the card and the spin at once, so either
  // way of showing has something to show.
  const fillFromProduct = (productId: string): void => {
    const product: IProduct | undefined = withImages.find(
      (each: IProduct) => each._id === productId,
    );

    if (!product) {
      return;
    }

    const images: string[] = imagesOf(product);

    onChange(() => ({
      imageUrl: images[0],
      backImageUrl: images[1] ?? null,
      frames: images.slice(0, VIEWER_LIMITS.frames),
    }));
  };

  const addFrames = async (files: File[]): Promise<void> => {
    const room: number = VIEWER_LIMITS.frames - viewer.frames.length;

    // In the order they were picked: it is the order of the turn.
    const picked: File[] = files.slice(0, Math.max(0, room));

    if (picked.some((file) => file.size > StoreSitesEnum.MAX_IMAGE_SIZE_BYTES)) {
      handleClientError(t("storeSite.editor.imageTooLarge"), 4);
      return;
    }

    try {
      setIsUploading(true);

      for (const file of picked) {
        const url: string =
          await serviceMethodsInstance.storeSitesServiceMethods.uploadImage(
            storeId,
            file,
          );

        onChange((current) => ({
          frames: [...current.frames, url].slice(0, VIEWER_LIMITS.frames),
        }));
      }
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsUploading(false);
    }
  };

  const uploadModel = async (file: File | undefined): Promise<void> => {
    if (!file) {
      return;
    }

    if (!/\.glb$/i.test(file.name)) {
      handleClientError(t(`${KEY}.modelInvalid`), 4);
      return;
    }

    if (file.size > StoreSitesEnum.MAX_MODEL_SIZE_BYTES) {
      handleClientError(t(`${KEY}.modelTooLarge`), 4);
      return;
    }

    try {
      setIsUploading(true);

      const modelUrl: string =
        await serviceMethodsInstance.storeSitesServiceMethods.uploadModel(
          storeId,
          file,
        );

      onChange(() => ({ modelUrl }));
    } catch (error: any) {
      handleClientError(error);
    } finally {
      setIsUploading(false);
    }
  };

  const moveFrame = (from: number, to: number): void =>
    onChange((current) => {
      const frames: string[] = [...current.frames];

      frames.splice(to, 0, frames.splice(from, 1)[0]);

      return { frames };
    });

  return (
    <Form layout="vertical">
      <Form.Item label={t(`${KEY}.mode`)} extra={t(`${KEY}.hints.${viewer.mode}`)}>
        <Segmented<StoreSitesEnum.ViewerMode>
          block
          value={viewer.mode}
          onChange={(mode: StoreSitesEnum.ViewerMode) =>
            onChange(() => ({ mode }))
          }
          options={Object.values(Mode).map(
            (mode: StoreSitesEnum.ViewerMode) => ({
              value: mode,
              label: t(`${KEY}.modes.${mode}`),
            }),
          )}
        />
      </Form.Item>

      {viewer.mode !== Mode.MODEL && withImages.length > 0 && (
        <Form.Item label={t(`${KEY}.product`)} extra={t(`${KEY}.productHint`)}>
          <Select<string>
            showSearch
            allowClear
            value={null as unknown as string}
            placeholder={t(`${KEY}.productPlaceholder`)}
            optionFilterProp="label"
            onChange={(productId: string | undefined) =>
              productId && fillFromProduct(productId)
            }
            options={withImages.map((product: IProduct) => ({
              value: product._id,
              label: product.name,
            }))}
          />
        </Form.Item>
      )}

      {viewer.mode === Mode.TILT && (
        <>
          <Form.Item label={t(`${KEY}.front`)}>
            <ImageField
              storeId={storeId}
              value={viewer.imageUrl}
              onChange={(imageUrl: string | null) =>
                onChange(() => ({ imageUrl }))
              }
            />
          </Form.Item>
          <Form.Item label={t(`${KEY}.back`)} extra={t(`${KEY}.backHint`)}>
            <ImageField
              storeId={storeId}
              value={viewer.backImageUrl}
              onChange={(backImageUrl: string | null) =>
                onChange(() => ({ backImageUrl }))
              }
            />
          </Form.Item>
        </>
      )}

      {viewer.mode === Mode.SPIN && (
        <Form.Item
          label={`${t(`${KEY}.frames`)} (${viewer.frames.length}/${VIEWER_LIMITS.frames})`}
          extra={t(`${KEY}.framesHint`)}
        >
          {viewer.frames.length > 0 && (
            <div className="mb-2 grid grid-cols-4 gap-2">
              {viewer.frames.map((frame: string, index: number) => (
                <div
                  key={`${frame}-${index}`}
                  className="relative overflow-hidden rounded border"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getImageUrl(frame)}
                    alt=""
                    className="block aspect-square w-full object-cover"
                  />
                  <div className="flex items-center justify-between bg-black/5 dark:bg-white/10">
                    <Button
                      type="text"
                      size="small"
                      icon={<LeftOutlined />}
                      disabled={index === 0}
                      aria-label={t("storeSite.editor.moveUp")}
                      onClick={() => moveFrame(index, index - 1)}
                    />
                    <span className="text-[11px] opacity-70">{index + 1}</span>
                    <Button
                      type="text"
                      size="small"
                      icon={<RightOutlined />}
                      disabled={index === viewer.frames.length - 1}
                      aria-label={t("storeSite.editor.moveDown")}
                      onClick={() => moveFrame(index, index + 1)}
                    />
                  </div>
                  <Button
                    danger
                    size="small"
                    type="primary"
                    className="!absolute right-1 top-1"
                    icon={<DeleteOutlined />}
                    aria-label={t("storeSite.editor.removeImage")}
                    onClick={() =>
                      onChange((current) => ({
                        frames: current.frames.filter(
                          (_: string, position: number) => position !== index,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}
          <input
            ref={framesRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            hidden
            onChange={(event) => {
              const picked: File[] = Array.from(event.target.files ?? []);

              event.target.value = "";

              void addFrames(picked);
            }}
          />
          <Button
            icon={<UploadOutlined />}
            loading={isUploading}
            disabled={viewer.frames.length >= VIEWER_LIMITS.frames}
            onClick={() => framesRef.current?.click()}
          >
            {t(`${KEY}.addFrames`)}
          </Button>
        </Form.Item>
      )}

      {viewer.mode === Mode.MODEL && (
        <Form.Item label={t(`${KEY}.model`)} extra={t(`${KEY}.modelHint`)}>
          <Space align="center" wrap>
            <input
              ref={modelRef}
              type="file"
              accept=".glb,model/gltf-binary"
              hidden
              onChange={(event) => {
                const picked: File | undefined = event.target.files?.[0];

                event.target.value = "";

                void uploadModel(picked);
              }}
            />
            <Button
              icon={<UploadOutlined />}
              loading={isUploading}
              onClick={() => modelRef.current?.click()}
            >
              {viewer.modelUrl
                ? t(`${KEY}.changeModel`)
                : t(`${KEY}.chooseModel`)}
            </Button>
            {viewer.modelUrl && (
              <>
                <span className="text-xs opacity-70">{t(`${KEY}.modelSet`)}</span>
                <Button
                  danger
                  type="text"
                  icon={<DeleteOutlined />}
                  aria-label={t("storeSite.editor.remove")}
                  onClick={() => onChange(() => ({ modelUrl: null }))}
                />
              </>
            )}
          </Space>
        </Form.Item>
      )}

      <div className="flex flex-wrap items-end gap-x-6">
        <Form.Item label={t(`${KEY}.autoRotate`)}>
          <Switch
            checked={viewer.isAutoRotate}
            onChange={(isAutoRotate: boolean) =>
              onChange(() => ({ isAutoRotate }))
            }
          />
        </Form.Item>

        {hasHeight && (
          <Form.Item label={t(`${KEY}.height`)}>
            <InputNumber
              min={VIEWER_LIMITS.height.min}
              max={VIEWER_LIMITS.height.max}
              step={20}
              addonAfter="px"
              value={viewer.height}
              onChange={(height: number | null) =>
                onChange((current) => ({ height: height ?? current.height }))
              }
            />
          </Form.Item>
        )}

        <Form.Item label={t(`${KEY}.background`)}>
          <ColorPicker
            allowClear
            disabledAlpha
            value={viewer.background ?? undefined}
            showText={() => viewer.background ?? t(`${KEY}.noBackground`)}
            onChangeComplete={(picked) =>
              onChange(() => ({
                background: picked.toHexString().slice(0, 7),
              }))
            }
            onClear={() => onChange(() => ({ background: null }))}
          />
        </Form.Item>
      </div>
    </Form>
  );
};

export default ViewerFields;
