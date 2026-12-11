export type ISSEEventBroker = {
  event: string;
  message: unknown;
  optional: unknown;
  published_at: string;
};

export interface ISSESystemAccess {
  code?: string | null;
  email: string;
  message: string | null;
}

export interface ISystemContext {
  type: 'refresh';
}
