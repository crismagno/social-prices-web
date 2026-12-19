"use client";

import { yearRangeLabel } from "../../../shared/business/products/products.interface";
import { CSSProperties, ReactNode, useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import {
  Alert,
  Button,
  ConfigProvider,
  Drawer,
  Form,
  Input,
  InputNumber,
  Popconfirm,
  Select,
} from "antd";

import {
  EnvironmentOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
  UserOutlined,
} from "@ant-design/icons";

import StoreSitesEnum from "../../../shared/business/store-sites/store-sites.enum";
import {
  CART_WIDTH_PX,
  IStoreSiteCheckout,
  siteCheckoutOf,
} from "../../../shared/business/store-sites/store-site-checkout";
import {
  ICreateSiteOrder,
  IPublicSiteProduct,
} from "../../../shared/business/store-sites/store-sites.types";
import { IStoreSiteTheme } from "../../../shared/business/store-sites/store-site.interface";
import Urls from "../../../shared/common/routes-app/routes-app";
import brazilStates from "../../../shared/utils/mock-data/brazil-states.json";
import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import handleClientError from "../../common/HandleClientError/HandleClientError";
import ChargeRulesEnum from "../../../shared/business/charge-rules/charge-rules.enum";
import {
  IChargeAddress,
  IChargeLine,
  IShippingResult,
  IShippingRule,
  ITaxRule,
} from "../../../shared/business/charge-rules/charge-rules.interface";
import { calculateShipping } from "../../../shared/business/charge-rules/shipping-calculator";
import { calculateTax } from "../../../shared/business/charge-rules/tax-calculator";
import { cssUrl, formatSiteMoney } from "./site-format";
import styles from "./SiteCart.module.css";
import SiteThemeVars from "./SiteThemeVars";
import { ISiteCart, ISiteCartLine } from "./useSiteCart";
import useSiteT from "./useSiteT";
import { richTextToPlain } from "../../../shared/utils/rich-text/rich-text";

interface Props {
  /** The store the site sells for: the rules of one store are read by it. */
  storeId?: string;
  /** The rules an order pays by; none when the site charges none. */
  shippingRules?: IShippingRule[];
  taxRules?: ITaxRule[];
  /** Where the store is: what an order that is picked up is taxed by. */
  storeAddress?: IChargeAddress | null;
  slug: string;
  theme: IStoreSiteTheme;
  products: IPublicSiteProduct[];
  cart: ISiteCart;
  /** What the owner asks before an order is sent. */
  checkout: Partial<IStoreSiteCheckout> | null | undefined;
  /** Shows a product of the cart in full, over the cart. */
  onProductOpen: (productId: string) => void;
  /** A window over the page, or the whole page of the cart. */
  variant?: "drawer" | "page";
  /** Where the page of the cart leads back to. */
  homeUrl?: string;
  /** The name of the site, at the top of the page of the cart. */
  brandName?: string;
}

type TStep = "cart" | "checkout" | "done";

const STEPS: TStep[] = ["cart", "checkout", "done"];

/** One numbered part of the order form. */
const FormSection = ({
  number,
  title,
  hint,
  children,
}: {
  number: number;
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <section className={styles.formSection}>
    <header className={styles.formSectionHead}>
      <span className={styles.formSectionNumber}>{number}</span>
      <div>
        <h3>{title}</h3>
        {hint && <p>{hint}</p>}
      </div>
    </header>
    {children}
  </section>
);

// Only the name is always there: the rest is as the owner set the bag.
interface ICheckoutValues {
  name: string;
  email?: string;
  phoneNumber?: string;
  zip?: string;
  address1?: string;
  address2?: string;
  district?: string;
  city?: string;
  stateCode?: string;
  note?: string;
}

const Field = StoreSitesEnum.CheckoutField;
const Mode = StoreSitesEnum.ChatFieldMode;

const ADDRESS_NAMES: (keyof ICheckoutValues)[] = [
  "zip",
  "address1",
  "address2",
  "district",
  "city",
  "stateCode",
];

const STATES: { code: string; name: string }[] = brazilStates as {
  code: string;
  name: string;
}[];

/** The cart, the checkout and the confirmation: the same for every template. */
const SiteCart = ({
  slug,
  theme,
  products,
  cart,
  checkout,
  onProductOpen,
  variant = "drawer",
  homeUrl,
  brandName,
  storeId,
  shippingRules,
  taxRules,
  storeAddress,
}: Props) => {
  const t = useSiteT();

  const router = useRouter();

  const isPage: boolean = variant === "page";

  const [form] = Form.useForm<ICheckoutValues>();

  const {
    fields: modes,
    look,
    isShippingCharged,
    isTaxCharged,
  } = siteCheckoutOf(checkout);

  // The owner may keep the cart to a list: then a product does not open.
  const openProduct = look.isProductOpened ? onProductOpen : undefined;

  // A site that charges shipping does not arrange it later: its default words
  // say where the amount comes from. The owner's own words are kept.
  const shippingNote: string | null = look.isShippingNoteShown
    ? (look.shippingNote ??
      t(
        isShippingCharged
          ? "storeSite.cart.shippingAtCheckout"
          : "storeSite.cart.shippingNote",
      ))
    : null;

  const typed: Partial<ICheckoutValues> | undefined = Form.useWatch([], form);

  // An address that may be skipped is all or nothing: once any of it is
  // typed, the rest is needed, so the store never gets half an address.
  const isAddressStarted: boolean = ADDRESS_NAMES.some(
    (name: keyof ICheckoutValues) => !!typed?.[name]?.trim(),
  );

  const isAddressNeeded: boolean =
    modes[Field.ADDRESS] === Mode.REQUIRED ||
    (modes[Field.ADDRESS] === Mode.OPTIONAL && isAddressStarted);

  // Whether the order went with an email: only then is there an invite to read.
  const [hasSentEmail, setHasSentEmail] = useState<boolean>(false);

  const [step, setStep] = useState<TStep>("cart");
  const [isSending, setIsSending] = useState<boolean>(false);
  const [orderNumber, setOrderNumber] = useState<number | null>(null);
  // Refused by the store when the order was sent, whatever the page still shows.
  const [refusedIds, setRefusedIds] = useState<string[]>([]);

  useEffect(() => {
    // Reopening after an order starts a new cart, not the old confirmation.
    if (cart.isOpen && step === "done" && cart.count > 0) {
      setStep("cart");
    }
  }, [cart.isOpen, cart.count, step]);

  const productName = (productId: string): string =>
    products.find((product: IPublicSiteProduct) => product._id === productId)
      ?.name ?? t("storeSite.cart.removedProduct");

  const unavailableIds: string[] = Array.from(
    new Set([...cart.unavailableIds, ...refusedIds]),
  ).filter((productId: string) => cart.quantityOf(productId) > 0);

  const orderableLines: ISiteCartLine[] = cart.lines.filter(
    (line: ISiteCartLine) => !refusedIds.includes(line.product._id),
  );

  const [typedPromoCode, setTypedPromoCode] = useState<string>("");
  const [isCheckingPromoCode, setIsCheckingPromoCode] =
    useState<boolean>(false);

  const applyPromoCode = async (): Promise<void> => {
    if (!typedPromoCode.trim() || isCheckingPromoCode) {
      return;
    }

    setIsCheckingPromoCode(true);

    const outcome = await cart.applyPromoCode(typedPromoCode);

    setIsCheckingPromoCode(false);

    if (outcome === "applied") {
      setTypedPromoCode("");
    } else if (outcome === "invalid") {
      handleClientError(t("storeSite.cart.promoCodeInvalid"), 4);
    } else if (outcome === "tooMany") {
      handleClientError(t("storeSite.cart.promoCodeTooMany"), 4);
    } else {
      handleClientError(t("storeSite.checkout.networkError"), 4);
    }
  };

  // Where the visitor types a promo code, or sees the one that is applied.
  const renderPromoCode = () =>
    cart.promoCode ? (
      <div className={styles.summaryRow}>
        <span>
          {t("storeSite.cart.promoCode")}: <b>{cart.promoCode}</b>
        </span>
        <Button type="link" size="small" onClick={cart.removePromoCode}>
          {t("storeSite.cart.promoCodeRemove")}
        </Button>
      </div>
    ) : (
      <div style={{ display: "flex", gap: 8, margin: "8px 0" }}>
        <Input
          style={{ textTransform: "uppercase" }}
          maxLength={30}
          placeholder={t("storeSite.cart.promoCode")}
          aria-label={t("storeSite.cart.promoCode")}
          value={typedPromoCode}
          onChange={(event) => setTypedPromoCode(event.target.value)}
          onPressEnter={(event) => {
            // Inside the checkout form, Enter would send the order.
            event.preventDefault();
            applyPromoCode();
          }}
        />
        <Button
          onClick={applyPromoCode}
          loading={isCheckingPromoCode}
          disabled={!typedPromoCode.trim()}
        >
          {t("storeSite.cart.promoCodeApply")}
        </Button>
      </div>
    );

  // What the discounts of the products and the promo code take off, and what
  // is left to pay. The
  // order works it out again on the server: this is what the visitor is told.
  // What the order pays besides its products, by the rules of the store. The
  // order works it out again on the server: this is what the visitor is told.
  const chargeLines: IChargeLine[] = cart.lines.map(
    (line: ISiteCartLine): IChargeLine => ({
      productId: line.product._id,
      storeId: storeId ?? null,
      price: line.quantity > 0 ? line.lineTotal / line.quantity : 0,
      quantity: line.quantity,
      discount: line.discount,
    }),
  );

  // Shipping is known once there is somewhere to deliver to; an order with no
  // address is handed over by the store and pays none.
  const isAddressTyped: boolean =
    isAddressNeeded && !!typed?.city?.trim() && !!typed?.stateCode;

  // The site sells in one country: an address typed here is of it.
  const typedAddress: IChargeAddress = {
    countryCode: storeAddress?.countryCode ?? "BR",
    stateCode: typed?.stateCode ?? null,
    city: typed?.city ?? null,
    zip: typed?.zip ?? null,
    street: typed?.address1 ?? null,
  };

  const taxAmount: number = isTaxCharged
    ? calculateTax({
        rules: taxRules ?? [],
        lines: chargeLines,
        channel: ChargeRulesEnum.Channel.SITE,
        // Where it is delivered once that is typed; until then, and for an
        // order that is picked up, where the store is.
        address: isAddressTyped ? typedAddress : (storeAddress ?? null),
      }).amount
    : 0;

  const shipping: IShippingResult | null =
    isShippingCharged && step === "checkout" && isAddressTyped
      ? calculateShipping({
          rules: shippingRules ?? [],
          lines: chargeLines,
          address: typedAddress,
          channel: ChargeRulesEnum.Channel.SITE,
          isDelivery: true,
        })
      : null;

  const isNotDeliverable: boolean = !!shipping && !shipping.isDeliverable;

  const shippingAmount: number = shipping?.isDeliverable ? shipping.amount : 0;

  const totalToPay: number =
    Math.round((cart.total + taxAmount + shippingAmount) * 100) / 100;

  const renderDiscount = () =>
    cart.discount > 0 ||
    cart.promoCodeDiscount > 0 ||
    taxAmount > 0 ||
    !!shipping ? (
      <>
        {cart.discount > 0 && (
          <div className={styles.summaryRow}>
            <span>{t("storeSite.cart.discount")}</span>
            <span>- {formatSiteMoney(cart.discount)}</span>
          </div>
        )}
        {cart.promoCodeDiscount > 0 && (
          <div className={styles.summaryRow}>
            <span>{t("storeSite.cart.promoCode")}</span>
            <span>- {formatSiteMoney(cart.promoCodeDiscount)}</span>
          </div>
        )}
        {taxAmount > 0 && (
          <div className={styles.summaryRow}>
            <span>{t("storeSite.cart.tax")}</span>
            <span>+ {formatSiteMoney(taxAmount)}</span>
          </div>
        )}
        {shipping?.isDeliverable && (
          <div className={styles.summaryRow}>
            <span>{t("storeSite.cart.shipping")}</span>
            <span>
              {shipping.amount > 0
                ? `+ ${formatSiteMoney(shipping.amount)}`
                : t("storeSite.cart.shippingFree")}
            </span>
          </div>
        )}
        {isNotDeliverable && (
          <Alert
            style={{ margin: "8px 0" }}
            type="warning"
            showIcon
            message={t("storeSite.cart.notDeliverable")}
          />
        )}
        <div className={styles.summary}>
          <span>{t("storeSite.cart.totalToPay")}</span>
          <span>{formatSiteMoney(totalToPay)}</span>
        </div>
      </>
    ) : null;

  const itemCount: number = orderableLines.reduce(
    (total: number, line: ISiteCartLine) => total + line.quantity,
    0,
  );

  const canCheckout: boolean =
    orderableLines.length > 0 && unavailableIds.length === 0;

  const clear = (): void => {
    cart.clear();

    // Nothing left for the store to have refused.
    setRefusedIds([]);
  };

  const close = (): void => {
    cart.close();

    // The page of the cart has nothing behind it: closing goes back to the site.
    if (isPage && homeUrl) {
      router.push(homeUrl);
    }

    if (step === "done") {
      setStep("cart");
      setOrderNumber(null);
    }
  };

  const send = async (values: ICheckoutValues): Promise<void> => {
    const state = STATES.find(
      (candidate: { code: string }) => candidate.code === values.stateCode,
    );

    const asked = (field: StoreSitesEnum.CheckoutField): boolean =>
      modes[field] !== Mode.HIDDEN;

    const email: string | null =
      (asked(Field.EMAIL) && values.email?.trim().toLowerCase()) || null;

    const order: ICreateSiteOrder = {
      buyer: {
        name: values.name.trim(),
        email,
        phoneNumber: (asked(Field.PHONE) && values.phoneNumber?.trim()) || null,
        address: isAddressNeeded
          ? {
              address1: values.address1?.trim() ?? "",
              address2: values.address2?.trim() || null,
              district: values.district?.trim() ?? "",
              city: values.city?.trim() ?? "",
              stateCode: values.stateCode ?? "",
              stateName: state?.name ?? values.stateCode ?? "",
              zip: values.zip?.trim() ?? "",
            }
          : null,
      },
      items: orderableLines.map((line: ISiteCartLine) => ({
        productId: line.product._id,
        quantity: line.quantity,
      })),
      note: (asked(Field.NOTE) && values.note?.trim()) || null,
      promoCode: cart.promoCode,
    };

    try {
      setIsSending(true);

      const created =
        await serviceMethodsInstance.storeSitesServiceMethods.createOrder(
          slug,
          order,
        );

      setOrderNumber(created.number);
      setHasSentEmail(!!email);
      setRefusedIds([]);
      setStep("done");
      cart.clear();
      form.resetFields();
    } catch (error: any) {
      const body: any = error?.response?.data?.error ?? error?.response?.data;

      if (body?.code === StoreSitesEnum.ErrorCodes.ORDER_ITEMS_UNAVAILABLE) {
        setRefusedIds(Array.isArray(body.productIds) ? body.productIds : []);
        setStep("cart");
      } else if (body?.code === "SITE_ORDER_NOT_DELIVERABLE") {
        // The store changed where it delivers while this page was open.
        handleClientError(t("storeSite.cart.notDeliverable"), 6);
      } else if (body?.code === "SITE_ORDER_PROMO_CODE_INVALID") {
        // The store turned the code off while this page was open: the cart
        // goes back to its price without it before anything is sent.
        cart.removePromoCode();
        setStep("cart");
        handleClientError(t("storeSite.cart.promoCodeInvalid"), 6);
      } else if (
        body?.code === StoreSitesEnum.ErrorCodes.ORDER_FIELDS_MISSING
      ) {
        // The store changed what it asks while this page was open.
        handleClientError(t("storeSite.checkout.fieldsChanged"), 6);
      } else if (error?.response?.status === 429) {
        handleClientError(t("storeSite.checkout.tooManyAttempts"), 4);
      } else if (!error?.response) {
        handleClientError(t("storeSite.checkout.networkError"), 4);
      } else {
        // Never the server's own words: they are about the store, not the visitor.
        handleClientError(t("storeSite.checkout.failed"), 4);
      }
    } finally {
      setIsSending(false);
    }
  };

  const required = [
    {
      required: true,
      whitespace: true,
      message: t("storeSite.checkout.required"),
    },
  ];

  const rulesOf = (field: StoreSitesEnum.CheckoutField) =>
    modes[field] === Mode.REQUIRED ? required : [];

  // A field the visitor may skip says so.
  const labelOf = (field: StoreSitesEnum.CheckoutField, key: string): string =>
    modes[field] === Mode.OPTIONAL
      ? `${t(key)} ${t("storeSite.checkout.optional")}`
      : t(key);

  const addressRules = isAddressNeeded ? required : [];

  const title: string =
    step === "cart"
      ? (look.title ?? t("storeSite.cart.title"))
      : step === "checkout"
        ? t("storeSite.checkout.title")
        : t("storeSite.checkout.doneTitle");

  const clearButton =
    step === "cart" && cart.items.length > 0 ? (
      <Popconfirm
        title={t("storeSite.cart.clearConfirm")}
        okText={t("storeSite.cart.clear")}
        cancelText={t("storeSite.cart.clearCancel")}
        okButtonProps={{ danger: true }}
        placement="bottomRight"
        onConfirm={clear}
      >
        <Button type="text" danger size="small">
          {t("storeSite.cart.clear")}
        </Button>
      </Popconfirm>
    ) : null;

  const stepIndex: number = STEPS.indexOf(step);

  const content = (
    <>
      {(step !== "cart" || cart.items.length > 0) && (
        <ol className={styles.steps}>
          {STEPS.map((key: TStep, index: number) => (
            <li
              key={key}
              className={
                index < stepIndex
                  ? styles.stepDone
                  : index === stepIndex
                    ? styles.stepActive
                    : undefined
              }
            >
              <span>{index < stepIndex ? "✓" : index + 1}</span>
              {t(`storeSite.checkout.steps.${key}`)}
            </li>
          ))}
        </ol>
      )}
      {step === "cart" && (
        <div className={styles.cartLayout}>
          <div className={styles.cartMain}>
            {cart.items.length === 0 ? (
              <div
                className={styles.empty}
                style={{ "--empty-color": theme.primary } as CSSProperties}
              >
                <div className={styles.emptyArt} aria-hidden="true">
                  <span className={styles.emptyHalo} />
                  <span className={styles.emptySpark} />
                  <span className={styles.emptySpark} />
                  <span className={styles.emptySpark} />
                  <svg viewBox="0 0 96 96" className={styles.emptyBag}>
                    <path
                      d="M22 34h52l-4 44a6 6 0 0 1-6 5H32a6 6 0 0 1-6-5l-4-44Z"
                      fill="currentColor"
                      fillOpacity="0.14"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M36 40V28a12 12 0 0 1 24 0v12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M40 58c2.5 4 5 6 8 6s5.5-2 8-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3 className={styles.emptyTitle}>
                  {t("storeSite.cart.empty")}
                </h3>
                <p className={styles.emptyHint}>
                  {t("storeSite.cart.emptyHint")}
                </p>
                <button
                  type="button"
                  className={styles.emptyButton}
                  onClick={close}
                >
                  {t("storeSite.cart.keepShopping")}
                </button>
              </div>
            ) : (
              <div className={styles.lines}>
                {orderableLines.map((line: ISiteCartLine) => {
                  const { product } = line;
                  // Its size and colours, when the owner left them in the cart.
                  const size: string | undefined = look.isTagsShown
                    ? product.dimensions?.size
                    : undefined;
                  // The years it is for, when the owner left them in the cart.
                  const years: string = look.isYearsShown
                    ? yearRangeLabel(product.yearRange)
                    : "";
                  const colors: string[] = look.isTagsShown
                    ? (product.colors ?? [])
                    : [];

                  return (
                    <div
                      key={product._id}
                      className={`${styles.line} ${
                        look.isPhotoShown ? "" : styles.noPhoto
                      }`}
                    >
                      {look.isPhotoShown && (
                        <button
                          type="button"
                          className={styles.thumb}
                          style={{
                            backgroundImage: cssUrl(product.mainUrl),
                          }}
                          disabled={!openProduct}
                          aria-label={`${t("storeSite.cart.details")}: ${product.name}`}
                          onClick={() => openProduct?.(product._id)}
                        />
                      )}
                      <div className={styles.info}>
                        {look.isBrandShown && product.brand && (
                          <div className={styles.brand}>{product.brand}</div>
                        )}
                        {openProduct ? (
                          <button
                            type="button"
                            className={styles.name}
                            title={t("storeSite.cart.details")}
                            onClick={() => openProduct(product._id)}
                          >
                            {product.name}
                          </button>
                        ) : (
                          <div className={styles.name}>{product.name}</div>
                        )}
                        {look.isDescriptionShown && product.description && (
                          <div className={styles.description}>
                            {richTextToPlain(product.description)}
                          </div>
                        )}
                        {(size || colors.length > 0 || years) && (
                          <div className={styles.tags}>
                            {years && (
                              <span className={styles.tag}>
                                {t("storeSite.product.years")}: {years}
                              </span>
                            )}
                            {size && (
                              <span className={styles.tag}>
                                {t("storeSite.cart.size")}: {size}
                              </span>
                            )}
                            {colors.length > 0 && (
                              <span
                                className={styles.swatches}
                                title={t("storeSite.cart.colors")}
                              >
                                {colors.slice(0, 6).map((color: string) => (
                                  <span
                                    key={color}
                                    className={styles.swatch}
                                    style={{ background: color }}
                                  />
                                ))}
                                {colors.length > 6 && (
                                  <span className={styles.muted}>
                                    +{colors.length - 6}
                                  </span>
                                )}
                              </span>
                            )}
                          </div>
                        )}
                        <div className={styles.lineFoot}>
                          <div className={styles.stepper}>
                            <button
                              type="button"
                              aria-label={t("storeSite.cart.decrease")}
                              onClick={() =>
                                cart.setQuantity(product._id, line.quantity - 1)
                              }
                            >
                              −
                            </button>
                            <InputNumber
                              size="small"
                              variant="borderless"
                              controls={false}
                              min={0}
                              max={StoreSitesEnum.MAX_ORDER_ITEM_QUANTITY}
                              value={line.quantity}
                              aria-label={t("storeSite.cart.quantity")}
                              onChange={(value: number | null) =>
                                cart.setQuantity(product._id, value ?? 0)
                              }
                            />
                            <button
                              type="button"
                              aria-label={t("storeSite.cart.increase")}
                              disabled={
                                line.quantity >=
                                StoreSitesEnum.MAX_ORDER_ITEM_QUANTITY
                              }
                              onClick={() =>
                                cart.setQuantity(product._id, line.quantity + 1)
                              }
                            >
                              +
                            </button>
                          </div>
                          <div className={styles.prices}>
                            <div className={styles.lineTotal}>
                              {line.discount > 0 && (
                                <s
                                  style={{
                                    opacity: 0.55,
                                    fontWeight: 400,
                                    marginRight: 6,
                                  }}
                                >
                                  {formatSiteMoney(line.lineTotal)}
                                </s>
                              )}
                              {formatSiteMoney(line.lineTotal - line.discount)}
                            </div>
                            {line.quantity > 1 && (
                              <div className={styles.muted}>
                                {t("storeSite.cart.each", {
                                  price: formatSiteMoney(product.price),
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className={styles.removeLine}
                        aria-label={t("storeSite.cart.remove")}
                        title={t("storeSite.cart.remove")}
                        onClick={() => cart.remove(product._id)}
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                      </button>
                    </div>
                  );
                })}

                {unavailableIds.map((productId: string) => (
                  <div
                    key={productId}
                    className={`${styles.line} ${styles.unavailable}`}
                  >
                    <div className={styles.thumb} />
                    <div>
                      <div className={styles.name}>
                        {productName(productId)}
                      </div>
                      <div className={styles.muted}>
                        {t("storeSite.cart.unavailable")}
                      </div>
                    </div>
                    <Button
                      size="small"
                      onClick={() => {
                        cart.remove(productId);
                        setRefusedIds((current: string[]) =>
                          current.filter((id: string) => id !== productId),
                        );
                      }}
                    >
                      {t("storeSite.cart.remove")}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {unavailableIds.length > 0 && (
              <Alert
                style={{ marginTop: 16 }}
                type="warning"
                showIcon
                message={t("storeSite.cart.unavailableHint")}
              />
            )}
          </div>

          {cart.items.length > 0 && (
            <aside className={styles.cartAside}>
              <div className={styles.summaryCard}>
                <div className={styles.summaryRow}>
                  <span>{t("storeSite.cart.total")}</span>
                  <span>
                    {itemCount === 1
                      ? t("storeSite.cart.oneItem")
                      : t("storeSite.cart.items", { count: itemCount })}
                  </span>
                </div>
                <div className={styles.summary}>
                  <span>{t("storeSite.cart.subtotal")}</span>
                  <span>
                    {formatSiteMoney(
                      orderableLines.reduce(
                        (total: number, line: ISiteCartLine) =>
                          total + line.lineTotal,
                        0,
                      ),
                    )}
                  </span>
                </div>
                {look.isPromoCodeShown && renderPromoCode()}
                {renderDiscount()}
                {shippingNote && (
                  <div className={styles.note}>{shippingNote}</div>
                )}
              </div>

              <Button
                type="primary"
                className={styles.primary}
                size="large"
                block
                disabled={!canCheckout}
                onClick={() => setStep("checkout")}
              >
                {look.buttonLabel ?? t("storeSite.cart.checkout")}
              </Button>
            </aside>
          )}
        </div>
      )}

      {step === "checkout" && (
        <Form<ICheckoutValues>
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={send}
          disabled={isSending}
          size="large"
          className={`${styles.cartLayout} ${styles.checkoutForm}`}
        >
          <div className={styles.formMain}>
            <FormSection
              number={1}
              title={t("storeSite.checkout.sections.contact")}
              hint={t("storeSite.checkout.sections.contactHint")}
            >
              <Form.Item
                name="name"
                label={t("storeSite.checkout.name")}
                rules={required}
              >
                <Input
                  maxLength={120}
                  autoComplete="name"
                  prefix={<UserOutlined className={styles.fieldIcon} />}
                />
              </Form.Item>
              <div className={styles.fieldRow}>
                {modes[Field.EMAIL] !== Mode.HIDDEN && (
                  <Form.Item
                    name="email"
                    label={labelOf(Field.EMAIL, "storeSite.checkout.email")}
                    rules={[
                      ...rulesOf(Field.EMAIL),
                      {
                        type: "email",
                        message: t("storeSite.checkout.invalidEmail"),
                      },
                    ]}
                  >
                    <Input
                      maxLength={160}
                      autoComplete="email"
                      inputMode="email"
                      prefix={<MailOutlined className={styles.fieldIcon} />}
                    />
                  </Form.Item>
                )}
                {modes[Field.PHONE] !== Mode.HIDDEN && (
                  <Form.Item
                    name="phoneNumber"
                    label={labelOf(Field.PHONE, "storeSite.checkout.phone")}
                    rules={rulesOf(Field.PHONE)}
                  >
                    <Input
                      maxLength={30}
                      autoComplete="tel"
                      inputMode="tel"
                      prefix={<PhoneOutlined className={styles.fieldIcon} />}
                    />
                  </Form.Item>
                )}
              </div>
            </FormSection>

            {modes[Field.ADDRESS] !== Mode.HIDDEN && (
              <FormSection
                number={2}
                title={t("storeSite.checkout.sections.address")}
                hint={
                  modes[Field.ADDRESS] === Mode.OPTIONAL
                    ? t("storeSite.checkout.addressOptionalHint")
                    : t("storeSite.checkout.sections.addressHint")
                }
              >
                <div className={styles.fieldRow}>
                  <Form.Item
                    name="zip"
                    label={t("storeSite.checkout.zip")}
                    rules={addressRules}
                  >
                    <Input
                      maxLength={16}
                      autoComplete="postal-code"
                      inputMode="numeric"
                      prefix={
                        <EnvironmentOutlined className={styles.fieldIcon} />
                      }
                    />
                  </Form.Item>
                  <Form.Item
                    name="district"
                    label={t("storeSite.checkout.district")}
                    rules={addressRules}
                  >
                    <Input maxLength={80} />
                  </Form.Item>
                </div>
                <Form.Item
                  name="address1"
                  label={t("storeSite.checkout.address1")}
                  rules={addressRules}
                >
                  <Input maxLength={160} autoComplete="address-line1" />
                </Form.Item>
                <Form.Item
                  name="address2"
                  label={t("storeSite.checkout.address2")}
                >
                  <Input maxLength={160} autoComplete="address-line2" />
                </Form.Item>
                <div className={styles.fieldRow}>
                  <Form.Item
                    name="city"
                    label={t("storeSite.checkout.city")}
                    rules={addressRules}
                  >
                    <Input maxLength={80} autoComplete="address-level2" />
                  </Form.Item>
                  <Form.Item
                    name="stateCode"
                    label={t("storeSite.checkout.state")}
                    rules={
                      isAddressNeeded
                        ? [
                            {
                              required: true,
                              message: t("storeSite.checkout.required"),
                            },
                          ]
                        : []
                    }
                  >
                    <Select
                      showSearch
                      allowClear
                      optionFilterProp="label"
                      options={STATES.map(
                        (state: { code: string; name: string }) => ({
                          value: state.code,
                          label: `${state.name} (${state.code})`,
                        }),
                      )}
                    />
                  </Form.Item>
                </div>
              </FormSection>
            )}

            {modes[Field.NOTE] !== Mode.HIDDEN && (
              <FormSection
                number={modes[Field.ADDRESS] !== Mode.HIDDEN ? 3 : 2}
                title={labelOf(Field.NOTE, "storeSite.checkout.note")}
                hint={t("storeSite.checkout.sections.noteHint")}
              >
                <Form.Item
                  name="note"
                  rules={rulesOf(Field.NOTE)}
                  aria-label={t("storeSite.checkout.note")}
                >
                  <Input.TextArea maxLength={600} rows={3} showCount />
                </Form.Item>
              </FormSection>
            )}
          </div>

          {/* What is being ordered, beside the button that sends it. */}
          <aside className={`${styles.cartAside} ${styles.orderCard}`}>
            <div className={styles.orderTitle}>
              {t("storeSite.checkout.sections.order")}
            </div>
            <div className={styles.orderLines}>
              {orderableLines.map((line: ISiteCartLine) => (
                <div key={line.product._id} className={styles.orderLine}>
                  <span
                    className={styles.orderThumb}
                    style={{ backgroundImage: cssUrl(line.product.mainUrl) }}
                  >
                    <b>{line.quantity}</b>
                  </span>
                  <span className={styles.orderName}>{line.product.name}</span>
                  <span>{formatSiteMoney(line.lineTotal)}</span>
                </div>
              ))}
            </div>
            <div className={styles.summary}>
              <span>{t("storeSite.cart.subtotal")}</span>
              <span>{formatSiteMoney(cart.subtotal)}</span>
            </div>
            {renderPromoCode()}
            {renderDiscount()}
            {shippingNote && <div className={styles.note}>{shippingNote}</div>}

            <Button
              type="primary"
              className={styles.primary}
              size="large"
              block
              htmlType="submit"
              loading={isSending}
              disabled={isNotDeliverable}
            >
              {t("storeSite.checkout.send")}
            </Button>
            <Button
              block
              type="text"
              style={{ marginTop: 8 }}
              onClick={() => setStep("cart")}
            >
              {t("storeSite.checkout.back")}
            </Button>
            <div className={styles.privacy}>
              <LockOutlined /> {t("storeSite.checkout.privacy")}
            </div>
          </aside>
        </Form>
      )}

      {step === "done" && (
        <div className={styles.done}>
          <div className={styles.doneMark}>✓</div>
          <div>{t("storeSite.checkout.doneLabel")}</div>
          <div className={styles.doneNumber}>#{orderNumber}</div>
          {hasSentEmail ? (
            <>
              <p>{t("storeSite.checkout.inviteNote")}</p>
              <Button
                block
                type="primary"
                className={styles.primary}
                href={Urls.LOGIN}
                target="_blank"
                rel="noopener"
              >
                {t("storeSite.checkout.followOrder")}
              </Button>
            </>
          ) : (
            <p>{t("storeSite.checkout.doneNote")}</p>
          )}
          <Button block type="text" style={{ marginTop: 8 }} onClick={close}>
            {t("storeSite.checkout.keepBrowsing")}
          </Button>
        </div>
      )}
    </>
  );

  return (
    <ConfigProvider
      theme={{ token: { colorPrimary: theme.primary, borderRadius: 10 } }}
    >
      {isPage ? (
        <SiteThemeVars theme={theme} className={styles.page}>
          <header className={styles.pageTop}>
            <a className={styles.pageBack} href={homeUrl}>
              ← {t("storeSite.cart.keepShopping")}
            </a>
            {brandName && (
              <a className={styles.pageBrand} href={homeUrl}>
                {brandName}
              </a>
            )}
          </header>
          <main className={styles.pageBody}>
            <div className={styles.pageHead}>
              <h1>{title}</h1>
              {clearButton}
            </div>
            {content}
          </main>
        </SiteThemeVars>
      ) : (
        <Drawer
          open={cart.isOpen}
          onClose={close}
          title={title}
          extra={clearButton}
          width={`min(${CART_WIDTH_PX[look.width]}px, 100vw)`}
          placement={
            look.side === StoreSitesEnum.CartSide.LEFT ? "left" : "right"
          }
          destroyOnClose={false}
        >
          <SiteThemeVars theme={theme}>{content}</SiteThemeVars>
        </Drawer>
      )}
    </ConfigProvider>
  );
};

export default SiteCart;
