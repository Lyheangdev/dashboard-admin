import type {
  ContextClient,
  IGeneralStats,
  ILineProcessOutputs,
  IOuptus,
  IProcess,
  ISummaryTotalYield,
} from '~/shared/types/api.interface';
import type {
  ISSEEventBroker,
  ISSESystemAccess,
  ISystemContext,
} from '~/shared/types/sse.interface';
import { EPROD_STATUS } from '~/shared/utils/prod-status.enum';
import { SubscribeKey } from '~/shared/utils/subscribe-key.enum';

export const useSSEEventHandler = () => {
  const auth = useAuthStore();
  const globalChannel = useGlobalChannel();

  const stats = useStatsStore();
  const lineOutput = useLineOutputStore();
  const summaryYield = useSummaryStore();

  const sseEventHandler = async (streamStub: ISSEEventBroker) => {
    const eventType = streamStub.event;

    switch (eventType) {
      case `${SubscribeKey.USER_DELETE_ROLE}`:
      case `${SubscribeKey.USER_UPDATE_ROLE}`:
        const payloadUser = streamStub?.message as ISSESystemAccess;

        if (auth?.user?.email == payloadUser?.email) {
          globalChannel.open({
            isOpen: true,
            title: 'Action Required',
            description: 'Important updates have been made to your account.',
            email: payloadUser?.email || 'Unknown',
            message: payloadUser?.message || 'Unknown',
          });
        }

        break;

      case `${SubscribeKey.GENERAL_STATS}`:
        const payloadStats = streamStub?.message as IGeneralStats;
        stats.setStats(payloadStats);
        break;

      case `${SubscribeKey.LINE_PROCESSES}`:
        const payloadLineProcess = streamStub?.message as ILineProcessOutputs;
        const contextLineProcess = streamStub?.optional as ContextClient;
        if (contextLineProcess?.process_id == lineOutput?.activeProcess?.id) {
          lineOutput.setLineProcesses(payloadLineProcess);
        }
        break;

      case `${SubscribeKey.OUTPUTS_LINE_PROCESS}`:
        const payloadOutputs = streamStub?.message as IOuptus;
        const contextOutputs = streamStub?.optional as ContextClient;
        if (contextOutputs?.process_id == lineOutput?.activeProcess?.id) {
          lineOutput.setOutputs(
            (payloadOutputs || [])?.filter((out) => `${out.status}` != EPROD_STATUS.CLOSE),
          );
        }
        break;

      case `${SubscribeKey.SUMMARY_YEILD}`:
        const payloadSummaryYields = streamStub?.message as ISummaryTotalYield;
        summaryYield.setSummaryDayShift(payloadSummaryYields.day);
        summaryYield.setSummaryNightShift(payloadSummaryYields.night);
        break;

      case `${SubscribeKey.CONFIG_PROCESSES}`:
        const payloadProcesses = streamStub?.message as IProcess[];
        lineOutput.setProcesses(payloadProcesses);
        break;

      case `${SubscribeKey.SYSTEM_REFRESH}`:
        const payloadContext = streamStub?.message as ISystemContext;
        if (payloadContext.type == 'refresh' && typeof window !== 'undefined') {
          window.location.reload();
        }
      default:
        break;
    }
  };
  return { sseEventHandler };
};
