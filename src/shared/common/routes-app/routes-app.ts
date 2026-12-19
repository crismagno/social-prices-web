const Urls = {
  ROOT: "/",
  DASHBOARD: "/dashboard",
  LOGIN: "/login",
  LOGIN_EMPLOYEE: "/login-employee",
  LOGOUT: "/logout",
  SETTINGS: "/settings",
  NOTIFICATIONS: "/notifications",
  SUPPORT: "/support",
  TRANSACTIONS: "/transactions",
  NOTES: "/notes",
  // The central chat: every channel together, by customer.
  CHATS: "/chats",
  // Opens the central chat of one customer.
  CHATS_CUSTOMER: "/chats?customer=:customerId",
  // Ready answers for the chat (owner, ADMIN and MASTER manage them).
  QUICK_MESSAGES: "/quick-messages",
  QUICK_MESSAGES_CREATE: "/quick-messages/create",
  QUICK_MESSAGES_EDIT: "/quick-messages/:quickMessageId",
  APPS: "/apps",
  APPS_GOOGLE_CONTACTS: "/apps/google-contacts",
  APPS_TELEGRAM: "/apps/telegram",
  APPS_MESSENGER: "/apps/messenger",
  APPS_INSTAGRAM: "/apps/instagram",
  APPS_WHATSAPP: "/apps/whatsapp",
  APPS_SITE: "/apps/site",
  // Opens the site editor on one store.
  APPS_SITE_STORE: "/apps/site?store=:storeId",
  // The public storefront of one store.
  SITE: "/site/:slug",
  // A page of a site besides its home: products, about, support or the owner's.
  SITE_PAGE: "/site/:slug/:page",
  // The frame the site editor draws the draft in.
  SITE_PREVIEW: "/site-preview",
  // Opens the conversation of one person (their phone number).
  APPS_WHATSAPP_CHAT: "/apps/whatsapp?chat=:waId",
  // Opens the conversation of one person (their account-scoped id).
  APPS_INSTAGRAM_CHAT: "/apps/instagram?chat=:igsid",
  // Opens the conversation of one person (their Page-scoped id).
  APPS_MESSENGER_CHAT: "/apps/messenger?chat=:psid",
  // Opens the conversation of one person (a private chat has the person's id).
  APPS_TELEGRAM_CHAT: "/apps/telegram?chat=:chatId",
  // Shows only that contact in the list of the app.
  APPS_GOOGLE_CONTACTS_CONTACT: "/apps/google-contacts?contact=:contactId",
  VALIDATE_SIGN_IN_CODE: "/validate-sign-in-code",
  VALIDATE_SIGN_IN_EMPLOYEE_CODE: "/validate-sign-in-employee-code",
  RECOVER_PASSWORD: "/recover-password",
  UPDATE_EMAIL: "/update-email",
  UPDATE_USERNAME: "/update-username",

  // profile
  PROFILE: "/profile",
  PROFILE_EDIT: "/profile/edit",
  PROFILE_DELETE: "/profile/delete",

  // stores
  STORES: "/stores",
  NEW_STORE: "/stores/detail",
  EDIT_STORE: "/stores/detail?sid=:storeId",
  STORE: "/stores/:storeId",
  CUSTOMER_DASHBOARD: "/customer/dashboard",
  CUSTOMER_PURCHASES: "/customer/purchases",
  CUSTOMER_PURCHASE: "/customer/purchases/:saleId",
  CUSTOMER_CHATS: "/customer/chats",
  CUSTOMER_SITES: "/customer/sites",
  CUSTOMER_CHAT_STORE: "/customer/chats?store=:storeId",

  // products
  PRODUCTS: "/products",
  NEW_PRODUCT: "/products/detail",
  EDIT_PRODUCT: "/products/detail?pid=:productId",
  PRODUCT: "/products/:productId",

  // product-items
  PRODUCT_ITEMS: "/product-items",
  NEW_PRODUCT_ITEM: "/product-items/detail",
  EDIT_PRODUCT_ITEM: "/product-items/detail?piid=:productItemId",
  PRODUCT_ITEM: "/product-items/:productItemId",

  // customers
  CUSTOMERS: "/customers",
  NEW_CUSTOMER: "/customers/detail",
  EDIT_CUSTOMER: "/customers/detail?cid=:customerId",
  CUSTOMER: "/customers/:customerId",

  // sales
  SALES: "/sales",
  SALES_CREATE: "/sales/create",
  SALES_EDIT: "/sales/create?said=:saleId",
  SALES_CREATE_BY_CUSTOMER: "/sales/create?cid=:customerId",
  SALES_CREATE_BY_STORE: "/sales/create?sid=:storeId",
  SALES_CREATE_BY_PRODUCT: "/sales/create?pid=:productId",
  SALES_CREATE_BY_PRODUCT_ITEM: "/sales/create?piid=:productItemId",
  SALES_CREATE_BY_PRODUCT_AND_STORE:
    "/sales/create?pid=:productId&sid=:storeId",
  SALES_CREATE_BY_PRODUCT_AND_CUSTOMER:
    "/sales/create?pid=:productId&cid=:customerId",
  SALE: "/sales/:saleId",

  // categories
  CATEGORIES: "/categories",

  // tags
  TAGS: "/tags",

  // discounts of products
  DISCOUNTS: "/discounts",

  // rules of shipping and of tax
  SHIPPING_RULES: "/shipping-rules",
  TAX_RULES: "/tax-rules",

  // promo codes
  PROMO_CODES: "/promo-codes",

  // employees
  EMPLOYEES: "/employees",
  NEW_EMPLOYEE: "/employees/detail",
  EDIT_EMPLOYEE: "/employees/detail?empid=:employeeId",
  EMPLOYEE: "/employees/:employeeId",

  // manager panel
  MANAGER_LOGIN: "/manager/login",
  MANAGER_LOGOUT: "/manager/logout",
  MANAGER_VALIDATE_SIGN_IN_CODE: "/manager/validate-sign-in-code",
  MANAGER_RECOVER_PASSWORD: "/manager/recover-password",
  MANAGER_MANAGERS: "/manager/managers",
  MANAGER_NEW_MANAGER: "/manager/managers/detail",
  MANAGER_EDIT_MANAGER: "/manager/managers/detail?mid=:managerId",
  MANAGER_USERS: "/manager/users",
  MANAGER_EDIT_USER: "/manager/users/detail?uid=:userId",
  MANAGER_FEEDBACKS: "/manager/feedbacks",

  // download
  DOWNLOAD_SALE_SUMMARY: "/download/sales/summary?i=:tokenId",
};

export default Urls;
