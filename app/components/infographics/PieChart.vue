<script setup lang="ts">
import Highcharts from 'highcharts';
import type { Options } from 'highcharts';

// Local type for the caption API
type ChartWithCaption = Highcharts.Chart & {
  caption?: Highcharts.SVGElement;
};

const chartOptions: Options = {
  chart: {
    type: 'pie',
    className: 'bg-blue-50/40! rounded-xl!',
    backgroundColor: 'transparent',

    events: {
      render() {
        const chart = this as ChartWithCaption;
        const pie = chart.series[0];
        const caption = chart.caption;

        if (!pie || !caption || !pie.center) return;

        const centerXChart = chart.plotWidth / 2;
        const centerXPie = pie.center[0];

        if (centerXPie === undefined) return;

        caption.attr({
          x: centerXPie - centerXChart,
        });
      },
    },
  },

  accessibility: {
    point: {
      valueSuffix: '%',
    },
  },

  title: {
    text: '',
    align: 'right',
    verticalAlign: 'top',
    x: -15,
    y: 25,
    style: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#64748b',
    },
  },

  tooltip: {
    pointFormat: '{series.name}: <b>{point.percentage:.0f}%</b>',
  },

  legend: { enabled: false },

  plotOptions: {
    pie: {
      innerSize: '75%',
      allowPointSelect: true,
      cursor: 'pointer',
      borderRadius: 8,
      showInLegend: true,

      dataLabels: [
        {
          enabled: true,
          distance: 20,
          format: '{point.name}',
        },
        {
          enabled: true,
          backgroundColor: 'contrast',
          distance: -18,
          format: '{point.percentage:.0f}%',
          style: {
            fontSize: '0.9em',
            textOutline: 'none',
          },
        },
      ],
    },
  },

  series: [
    {
      type: 'pie',
      name: 'Registrations',

      data: [
        { name: 'SMT', y: 99.9 },
        { name: 'Hydroclean', y: 98.6 },
        { name: 'Routing', y: 95.0 },
        { name: 'Coating', y: 100.0 },
      ],
    },
  ],
  credits: {
    enabled: false,
  },
};
</script>

<template>
  <ClientOnly>
    <NuxtHighChart :options="chartOptions" />
  </ClientOnly>
</template>
