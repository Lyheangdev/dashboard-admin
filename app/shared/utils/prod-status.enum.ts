export enum EPROD_STATUS {
  RUNNING = '1',
  CLOSE = '2',
  CUT_OFF_MAINTENANCE = '3',
  CUT_OFF_DOWNTIME = '4',
}

/**
 * @Note!
 * 1. EPROD_STATUS.RUNNING <--> ELINE_STATUS.RUNNING
 */
export enum ELINE_STATUS {
  RUNNING = '1',
  DOWNTIME = '2',
  MAINTENANCE = '3',
  UPTIME = '4',
  STOPPED = '5',
}

export enum EWORKORDER_STATUS {
  NEW = '4',
  RUNNING = '1',
  CLOSED = '2',
  CUTOFF = '3',
}
