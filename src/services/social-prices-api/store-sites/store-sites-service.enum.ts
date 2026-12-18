namespace StoreSitesServiceEnum {
  export enum Methods {
    FIND_BY_STORE_ID = "/store-sites/store/:storeId",
    SAVE = "/store-sites/store/:storeId",
    SLUG_AVAILABLE = "/store-sites/slug-available/:slug",
    PUBLISH = "/store-sites/store/:storeId/publish",
    UNPUBLISH = "/store-sites/store/:storeId/unpublish",
    UPLOAD_IMAGE = "/store-sites/store/:storeId/images",
    UPLOAD_VIDEO = "/store-sites/store/:storeId/videos",
    UPLOAD_MODEL = "/store-sites/store/:storeId/models",
    MOCKS = "/store-sites/store/:storeId/mocks",
    MOCK = "/store-sites/mocks/:mockId",
    PUBLIC_FIND_BY_SLUG = "/public/store-sites/:slug",
    PUBLIC_CREATE_ORDER = "/public/store-sites/:slug/orders",
    PUBLIC_CHECK_PROMO_CODE = "/public/store-sites/:slug/promo-codes/check",
    PUBLIC_CHAT_START = "/public/store-sites/:slug/chat",
    PUBLIC_CHAT_CONTACT = "/public/store-sites/:slug/chat/contact",
    PUBLIC_CHAT_MESSAGES = "/public/store-sites/:slug/chat/messages",
    PUBLIC_CHAT_MEDIA = "/public/store-sites/:slug/chat/media",
    PUBLIC_CHAT_MESSAGE = "/public/store-sites/:slug/chat/messages/:messageId",
    PUBLIC_CHAT_TYPING = "/public/store-sites/:slug/chat/typing",
    PUBLIC_CHAT_ATTACHMENT = "/public/store-sites/:slug/chat/messages/:messageId/attachments/:index",
  }
}

export default StoreSitesServiceEnum;
