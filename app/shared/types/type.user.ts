export interface ITester {
  name?: string;
}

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
  role?: { role?: string } | null;
  code?: string | null;
  status?: number;
  isBanned: boolean;
  created_at?: string;
  created_by?: string;
}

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
