export const BUSINESS_USERS_QUERY_KEY = ["business-users"] as const;

export interface BusinessAddress {
  country: string;
  state: string;
  province: string;
  city: string;
  district: string;
  neighborhood: string;
  landmark: string;
  postalCode: string;
  street: string;
  houseNumber: string;
  recipientName: string;
  phone: string;
  addressRole: string;
  isDefault: boolean;
}

export interface CreateBusinessUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  customerNumber: number;
  companyName: string;
  address: BusinessAddress;
  contactPerson: string;
  phone: string;
  homePageShop: string;
  VAT_IDNumber: string;
  purchesingAssociation: string;
  WayOfFindOurCompany: string;
}

export interface UpdateBusinessUserPayload
  extends Omit<CreateBusinessUserPayload, "password"> {
  id?: string;
  password?: string;
}

export interface BusinessUserRecord
  extends Omit<CreateBusinessUserPayload, "password"> {
  id?: string;
  _id?: string;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
}
