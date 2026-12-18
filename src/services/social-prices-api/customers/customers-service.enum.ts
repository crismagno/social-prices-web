namespace CustomersServiceEnum {
  export enum Methods {
    CREATE = "/customers",
    UPDATE = "/customers",
    FIND_BY_ID = "/customers/:customerId",
    FIND_BY_OWNER_USER_TABLE_STATE = "/customers/ownerUserTableState",
    FIND_BY_STORE_TABLE_STATE = "/customers/storeTableState/:storeId",
    UPDATE_CUSTOMERS_STORE = "/customers/storeAssociation",
    INVITE = "/customers/:customerId/invite",
    ADD_ADDRESS = "/customers/:customerId/addresses",
    COUNT_BY_OWNER_USER = "/customers/ownerUser/count",
    UPLOAD_CUSTOMERS = "/customers/uploadCustomers",
    DOWNLOAD_CUSTOMERS = "/customers/downloadCustomers",
  }
}

export default CustomersServiceEnum;
