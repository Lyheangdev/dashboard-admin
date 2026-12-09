export enum EPROD_STATUS {
  RUNNING = '1',
  CLOSE = '2',
  CUT_OFF = '3',
}

/**
 * @Note!
 * 1. EPROD_STATUS.RUNNING <--> ELINE_STATUS.RUNNING
 */
export enum ELINE_STATUS {
  RUNNING = '1',
  DOWNTIME = '2',
  MAINTENANCE = '3',
  STOPPED = '4',
}
