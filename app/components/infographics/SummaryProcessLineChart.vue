<script setup lang="ts">
import type { Options } from 'highcharts';
import { ELINE_STATUS } from '~/shared/utils/prod-status.enum';

const lineOutput = useLineOutputStore();

const local_stats = computed(() => {
  let runningTotal = 0;
  let stoppedTotal = 0;
  let uptimeTotal = 0;
  let downtimeTotal = 0;
  let maintenanceTotal = 0;

  (lineOutput.lines || []).forEach((x) => {
    if (`${x.line_status}` == ELINE_STATUS.RUNNING) {
      runningTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.DOWNTIME) {
      downtimeTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.MAINTENANCE) {
      maintenanceTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.UPTIME) {
      uptimeTotal += 1;
    } else if (`${x.line_status}` == ELINE_STATUS.STOPPED) {
      uptimeTotal += 1;
    }
  });
  return { runningTotal, stoppedTotal, uptimeTotal, downtimeTotal, maintenanceTotal };
});

const activeProcess = computed(() => lineOutput.activeProcess?.process ?? 'N/A');

const chartOptions = computed<Options>(() => ({
  chart: {
    type: 'pie',
    backgroundColor: 'transparent',
    spacing: [0, 0, 0, 0],
    margin: 0,
    height: 380,
    spacingLeft: 3,
    spacingRight: 3,
    events: {
      render() {
        const pie = this.series[0];
        const center = pie?.center;

        if (!pie || !center) return;

        const x = this.plotLeft + center[0]!;
        const y = this.plotTop + center[1]!;

        const total = pie.points.reduce((sum, point) => sum + (point.y ?? 0), 0);

        const labels = [
          { text: 'Total', y: y - 18, size: '13px', weight: '400' },
          { text: `${total} Lines`, y: y + 8, size: '22px', weight: '700' },
          { text: `Prc. ${activeProcess.value}`, y: y + 30, size: '13px', weight: '500' },
        ];

        if (!this.centerLabels) {
          this.centerLabels = labels.map((item, index) =>
            this.renderer
              .text(item.text, x, item.y)
              .attr({ align: 'center' })
              .css({
                fontSize: item.size,
                fontWeight: item.weight,
                color: index === 1 ? '#0f172a' : '#64748b',
              })
              .add(),
          );
        } else {
          labels.forEach((item, index) => {
            this.centerLabels?.[index]?.attr({
              text: item.text,
              x,
              y: item.y,
            });
          });
        }
      },
    },
  },

  title: {
    text: '',
  },

  tooltip: {
    useHTML: true,
    backgroundColor: '#ffffff',
    borderWidth: 0,
    borderRadius: 10,
    shadow: {
      color: 'rgba(0,0,0,0.12)',
      opacity: 0.12,
      width: 8,
    },
    padding: 12,
    pointFormat: `
      <div style="font-size:12px;color:#64748b">
        {series.name}
      </div>
      <div style="font-size:16px;font-weight:700;color:#0f172a">
        {point.y} Machines
      </div>
    `,
  },

  legend: {
    enabled: true,
    layout: 'horizontal',
    align: 'center',
    verticalAlign: 'bottom',
    floating: false,
    itemDistance: 10,
    itemMarginTop: 5,
    itemMarginBottom: 10,
    margin: 0,
    y: 0,
    itemStyle: {
      color: '#535353',
    },
    itemHoverStyle: {
      color: '#a3a3a3',
    },
    itemHiddenStyle: {
      color: '#a3a3a3',
    },
  },

  plotOptions: {
    pie: {
      innerSize: '66%',
      size: '80%',
      center: ['50%', '40%'],
      allowPointSelect: true,
      cursor: 'pointer',
      borderWidth: 3,
      borderColor: 'transparent',
      borderRadius: 6,
      slicedOffset: 8,
      showInLegend: true,
      animation: {
        duration: 800,
      },
      states: {
        hover: {
          brightness: 0.08,
          halo: {
            size: 8,
            opacity: 0.15,
          },
        },
        inactive: {
          opacity: 0.45,
        },
      },

      dataLabels: {
        enabled: true,
        distance: -24,
        format: '{point.y}',
        filter: {
          property: 'y',
          operator: '>',
          value: 0,
        },
        style: {
          fontSize: '13px',
          fontWeight: '700',
          color: '#ffffff',
          textOutline: 'none',
        },
      },
    },
  },

  series: [
    {
      type: 'pie',
      name: 'Production Status',
      data: [
        { name: 'In Running', y: local_stats?.value?.runningTotal || 0, color: '#22c55e' },
        { name: 'Ready To Go', y: local_stats?.value?.uptimeTotal || 0, color: '#3b82f6' },
        { name: 'Maintenance', y: local_stats?.value?.maintenanceTotal || 0, color: '#f59e0b' },
        { name: 'Downtime', y: local_stats?.value?.downtimeTotal || 0, color: '#ef4444' },
        { name: 'Stopped', y: local_stats?.value?.stoppedTotal || 0, color: '#a3a3a3' },
      ],
    },
  ],
  credits: {
    enabled: false,
  },
}));
</script>

<template>
  <ClientOnly>
    <NuxtHighChart :options="chartOptions" />
  </ClientOnly>
</template>
