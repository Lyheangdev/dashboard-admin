import { ELINE_STATUS, EPROD_STATUS } from './prod-status.enum';

export const prodStatusOptions = [
  { label: 'Running', value: EPROD_STATUS.RUNNING },
  { label: 'Cut Off', value: EPROD_STATUS.CUT_OFF },
  { label: 'Close WO', value: EPROD_STATUS.CLOSE },
];

export const lineStatusOptions = [
  { label: 'Running', value: ELINE_STATUS.RUNNING },
  { label: 'Stopped', value: ELINE_STATUS.STOPPED },
  { label: 'Downtime', value: ELINE_STATUS.DOWNTIME },
  { label: 'Maintenance', value: ELINE_STATUS.MAINTENANCE },
];

export const getProdStatus = (status: string) => {
  switch (status) {
    case EPROD_STATUS.RUNNING:
      return 'Running';
    case EPROD_STATUS.CUT_OFF:
      return 'Cut Off';

    default:
    case ELINE_STATUS.STOPPED:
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

    default:
    case ELINE_STATUS.STOPPED:
      return 'Closed';
  }
};
