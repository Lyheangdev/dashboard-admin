export interface ITester {
  name?: string;
}
//--- Store
export interface IUserStore {
  id?: number;
  full_name?: string;
  email?: string;
  bio?: string;
  profile_url?: string;
  role?: string;
  code?: string;
  isBanned?: boolean;
  status?: number;
  permissions?: string[];
  views?: string[];
  resources?: string[];
  created_at: string;
}

//--- Api User
export interface IAuthUser {
  id: number;
  full_name?: string;
  email?: string;
  bio?: string;
  profile_url?: string;
  role: string;
  isBanned: boolean;
  status: number;
  code: string;
  permissions: string[];
  resources: string[];
  views: string[];
  created_at: string;
  updated_at: string;
}

export interface IUser {
  id: number;
  first_name?: string | null;
  last_name?: string | null;
  email?: string;
  bio?: string | null;
  role?: { id: number; role?: string } | null;
  code?: string | null;
  status?: number;
  isBanned: boolean;
  created_at?: string;
  created_by?: string;
}

//--- Api Permission
export interface IPermission {
  id: number;
  action?: string;
  resource?: string;
}

//--- Api Role
export interface IRole {
  id: number;
  role: string;
  remark?: string | null;
  permissions: IPermission[];
}

//--- Api Menu
export interface IMenu {
  id: number;
  menu: string;
  miscellaneous?: string | null;
  note?: string | null;
}

//--- Api Users & Rols Config
export interface IConfigUsersRoles {
  users: Array<{
    id: number;
    first_name: string | null;
    last_name: string | null;
    code: string | null;
    email: string;
  }>;
  roles: Array<IRole>;
}

export interface IRoleMenusPermissions extends IRole {
  views: Array<IMenu>;
  permissions: Array<IPermission>;
}
