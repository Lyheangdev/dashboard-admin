import { ELINE_STATUS, EPROD_STATUS } from './prod-status.enum';

export const prodStatusOptions = [
  { label: 'Running', value: EPROD_STATUS.RUNNING },
  { label: 'Cut Off - Maintenance', value: EPROD_STATUS.CUT_OFF_MAINTENANCE },
  { label: 'Cut Off - Downtime', value: EPROD_STATUS.CUT_OFF_DOWNTIME },
  { label: 'Close WO', value: EPROD_STATUS.CLOSE },
];

export const lineStatusOptions = [
  { label: 'Ready to go', value: ELINE_STATUS.UPTIME },
  { label: 'Running', value: ELINE_STATUS.RUNNING },
  { label: 'Stopped', value: ELINE_STATUS.UPTIME },
  { label: 'Downtime', value: ELINE_STATUS.DOWNTIME },
  { label: 'Maintenance', value: ELINE_STATUS.MAINTENANCE },
];

export const getProdStatus = (status: string) => {
  switch (status) {
    case EPROD_STATUS.RUNNING:
      return 'Running';

    case EPROD_STATUS.CUT_OFF_MAINTENANCE:
    case EPROD_STATUS.CUT_OFF_DOWNTIME:
      return 'Cut Off';

    default:
    case EPROD_STATUS.CLOSE:
      return 'Closed';
  }
};

export const getLineStatus = (status: string) => {
  switch (status) {
    case ELINE_STATUS.RUNNING:
      return 'Running';
    case ELINE_STATUS.DOWNTIME:
      return 'Downtime';

    case ELINE_STATUS.MAINTENANCE:
      return 'Maintenance';

    case ELINE_STATUS.STOPPED:
      return 'Closed';

    default:
    case ELINE_STATUS.UPTIME:
      return 'Ready to go';
  }
};
