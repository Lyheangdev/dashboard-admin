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

// --- Api Customer
export interface ICustomer {
  id: number;
  name: string | null;
  description: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Process
export interface IProcess {
  id: number;
  process: string | null;
  note: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Project
export interface IProject {
  id: number;
  customer_id: number;
  name: string | null;
  unit_per_hour: number;
  note: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Line
export interface ILine {
  id: number;
  name: string | null;
  note: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Line Process
export interface ILineProcess {
  id: number;
  process: IProcess | null;
  line: ILine | null;
  status: number | null;
  remark: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Workorder
export interface IWorkorder {
  id: number;
  project_id: number;
  code: string | null;
  status: number | null;
  note: string | null;
  project: IProject | null;
  joborder: IJoborder | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Workorder
export interface IJoborder {
  id: number;
  workorder_id: number;
  code: string | null;
  qty: number | null;
  note: string | null;
  workorder: IWorkorder | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Downtime Info
export interface IDowntimeInfo {
  id: number;
  code: string | null;
  symptom: string | null;
  remark: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Defection Info
export interface IDefectionInfo {
  id: number;
  mode: string | null;
  note: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Location
export interface ILocation {
  id: number;
  location: string | null;
  remark: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

export interface ILineProcessFlat {
  line_id: number | null;
  process_id: number | null;
  line_name: string | null;
  line_status: number | null;
  process_name: string | null;
}

// --- Api Line Owner
export interface ILineOwner {
  id: number;
  owner: IUser | null;
  line: ILineProcessFlat | null;
  remark: string | null;
  created_at: string | null;
  updated_at: string | null;
  created_by: string | null;
}

// --- Api Output
export interface IOutput {
  id: number;
  process: IProcess | null;
  workorder: IWorkorder | null;
  joborder: IJoborder | null;
  project: IProject | null;
  downtime_info_id: IDowntimeInfo | null;
  defection_info_id: IDefectionInfo | null;
  location_id: number | null;
  line_process: ILineProcessFlat | null;
  shift: number | null;
  cycle_time: number | null;
  operation_ratio: number | null;
  output_yield: number | null;
  output_actual: number | null;
  downtime_minutes: number | null;
  defect_qty: number | null;
  status: number | null;
  publish_date: string | null;
  remark: string | null;
  start_datetime: string | null;
  end_datetime: string | null;
  created_at: string | null;
}

// --- Api General Config
export interface IGeneralConfig {
  processes: IProcess[] | null;
  projects: IProject[] | null;
  joborders: IJoborder[] | null;
  workorders: IWorkorder[] | null;
  locations: ILocation[] | null;
  line_processes: ILineProcessFlat[] | null;
  defection_infos: IDefectionInfo[] | null;
  downtime_infos: IDowntimeInfo[] | null;
}

// --- Api General Stats
export interface IGeneralStats {
  total_projects?: number | null;
  total_lines?: number | null;
  total_workorders?: number | null;
  total_joborders?: number | null;
  total_processes?: number | null;
  total_line_owners?: number | null;
  total_customers?: number | null;
}

// --- Api lines outputs
export interface ILinesOutputs {
  line_processes: ILineProcessFlat[];
  outputs: IOutput[];
}

export type ILineProcessOutputs = ILineProcessFlat[];
export type IOuptus = IOutput[];

// --- Api context client
export interface ContextClient {
  process_id: number | null;
  line_process_id: number | null;
}

// --- Api summary yield
export interface ISummaryYield {
  process_id: number;
  process_name: string;
  shift: number;
  overall_yield: string;
}

export interface ISummaryTotalYield {
  day: ISummaryYield[] | null;
  night: ISummaryYield[] | null;
}
