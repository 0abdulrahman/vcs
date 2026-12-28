export type IRole = "SUPER_ADMIN" | "ADMIN" | "USER";

export type IGender = "male" | "female";

export interface IUser {
  id: string;
  username: string;
  email: string;
  phone: string | null;
  firstName: string;
  lastName: string;
  gender: IGender;
  emailVerified: boolean;
  phoneVerified: boolean;
  role: IRole;
}
