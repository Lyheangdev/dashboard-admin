<script setup lang="ts">
import type { Options } from 'highcharts';
import { computed } from 'vue';
import { useSummaryStore } from '~/stores/useSummaryYield';

const summaryYield = useSummaryStore();

const chartOptions = computed<Options>(() => ({
  chart: {
    type: 'bar',
    className: 'rounded-xl!',
    backgroundColor: 'transparent',
    height: 380,
    spacingBottom: 10,
    spacingTop: 10,
  },

  title: {
    text: '',
    align: 'right',
    verticalAlign: 'top',
    x: 0,
    y: 0,
    style: {
      fontSize: '0.875rem',
      fontWeight: '600',
      color: '#64748b',
    },
  },

  xAxis: {
    categories: [...(summaryYield.process_labels ?? [])],
    title: {
      text: undefined,
    },
    gridLineWidth: 1,
    gridLineColor: '#e6e6e6',
    lineWidth: 0,
    labels: {
      style: {
        color: '#64748b',
        fontSize: '0.75rem',
      },
    },
  },

  yAxis: {
    min: 0,
    max: 100,
    title: { text: '' },
    labels: {
      format: '{value}%',
      overflow: 'justify',
      style: {
        color: '#64748b',
        fontSize: '0.75rem',
      },
    },
    gridLineWidth: 0,
  },

  tooltip: {
    headerFormat: `
      <div style="display: flex">
        <div>
          <svg width="10" height="30">
            <path
              d="M 1.5 1.5 L 1.5 28.5"
              stroke="{series.color}"
              stroke-width="3"
              stroke-linecap="round"
            />
          </svg>
        </div>
        <div>
          <div class="highcharts-header">
            {point.key}
          </div>
    `,
    pointFormat: `
      <span style="color: var(--highcharts-neutral-color-40)">
        {series.name}
      </span>
      <b style="padding-left: 0.5em">{point.y:.2f}%</b>
    `,
    footerFormat: '</div></div>',
    useHTML: true,
  },

  legend: {
    layout: 'horizontal',
    align: 'center',
    verticalAlign: 'bottom',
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
    bar: {
      borderWidth: 0,
      borderRadius: '20%',
      dataLabels: {
        enabled: true,
        format: '{y:.2f}%',
        distance: 10,
        style: {
          color: '#ffffff',
          textOutline: 'none',
          fontSize: '0.60rem',
          fontWeight: '600',
        },
      },
      groupPadding: 0.02,
    },
  },

  series: [
    {
      type: 'bar',
      name: 'Day Shift',
      color: '#2b7fff',
      borderWidth: 1,
      borderColor: '#155dfc',
      data: [...(summaryYield.day_shift_yeilds ?? [])],
    },
    {
      type: 'bar',
      name: 'Night Shift',
      color: '#51a2ff',
      borderWidth: 1,
      borderColor: '#51a2ff',
      data: [...(summaryYield.night_shift_yields ?? [])],
    },
  ],

  credits: {
    enabled: false,
  },
}));
</script>

<template>
  <ClientOnly>
    <p class="text-blue-"></p>
    <NuxtHighChart :options="chartOptions" />
  </ClientOnly>
</template>
