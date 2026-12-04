import AppsEnum from "../apps/apps.enum";
import { IAddress } from "../shared/address/address.interface";
import { ICreatedAtEntity } from "../shared/global/created-at.interface";
import { IUpdatedAtEntity } from "../shared/global/updated-at.interface";
import PersonEnum from "../shared/person/person.enum";
import { IPhoneNumber } from "../shared/phone/phone-number.interface";
import { IUserLimits } from "./user-limits.interface";
import UsersEnum from "./users.enum";

// Preferences of the account; a null value keeps the system's default.
export interface IUserSettings {
  salesChartDateRange: UsersEnum.SalesChartDateRange | null;
  // The customer a new sale (fast or complete) starts with.
  defaultSaleCustomerId: string | null;
}

export default interface IUser extends ICreatedAtEntity, IUpdatedAtEntity {
  readonly _id: string;
  uid: string;
  name: string | null;
  username: string | null;
  email: string | null;
  providerToken: string;
  providerId: string | null;
  avatar: string | null;
  authProvider: UsersEnum.Provider;
  phoneNumbers: IPhoneNumber[];
  status: UsersEnum.Status | null;
  extraDataProvider: any | null;
  birthDate: Date | null;
  addresses: IAddress[];
  gender: PersonEnum.Gender | null;
  loggedByAuthProvider: UsersEnum.Provider;
  about: string | null;
  idNumber: string | null;
  cpf: string | null;
  cnpj: string | null;
  type: UsersEnum.Type;
  limits?: IUserLimits | null;
  enabledApps?: AppsEnum.App[];
  settings?: IUserSettings | null;
}
