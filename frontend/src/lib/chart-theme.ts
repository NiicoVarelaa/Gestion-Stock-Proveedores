import type { ChartOptions } from 'chart.js';

export interface ChartTheme {
  isDark: boolean;
  text: string;
  muted: string;
  grid: string;
  border: string;
  tooltipBg: string;
  tooltipText: string;
  primary: string;
  success: string;
  destructive: string;
  warning: string;
  palette: string[];
  paletteSoft: string[];
}

const LIGHT: ChartTheme = {
  isDark: false,
  text: 'hsl(222.2 47.4% 11.2%)',
  muted: 'hsl(215.4 16.3% 46.9%)',
  grid: 'hsl(214.3 31.8% 91.4%)',
  border: 'hsl(214.3 31.8% 91.4%)',
  tooltipBg: 'hsl(222.2 47.4% 11.2%)',
  tooltipText: 'hsl(210 40% 98%)',
  primary: 'hsl(221.2 83.2% 53.3%)',
  success: 'hsl(160 84.1% 39.4%)',
  destructive: 'hsl(0 72.2% 50.6%)',
  warning: 'hsl(32.1 94.6% 43.7%)',
  palette: [
    'hsl(221.2 83.2% 53.3%)',
    'hsl(160 84.1% 39.4%)',
    'hsl(32.1 94.6% 43.7%)',
    'hsl(0 72.2% 50.6%)',
    'hsl(262.1 83.3% 57.8%)',
    'hsl(330.4 81.2% 60.4%)',
    'hsl(188.7 94.5% 42.7%)',
    'hsl(215.4 16.3% 46.9%)',
  ],
  paletteSoft: [
    'hsla(221.2, 83.2%, 53.3%, 0.72)',
    'hsla(160, 84.1%, 39.4%, 0.72)',
    'hsla(32.1, 94.6%, 43.7%, 0.72)',
    'hsla(0, 72.2%, 50.6%, 0.72)',
    'hsla(262.1, 83.3%, 57.8%, 0.72)',
    'hsla(330.4, 81.2%, 60.4%, 0.72)',
    'hsla(188.7, 94.5%, 42.7%, 0.72)',
    'hsla(215.4, 16.3%, 46.9%, 0.72)',
  ],
};

const DARK: ChartTheme = {
  isDark: true,
  text: 'hsl(210 40% 98%)',
  muted: 'hsl(215 20.2% 65.1%)',
  grid: 'hsl(217.2 32.6% 20%)',
  border: 'hsl(217.2 32.6% 24%)',
  tooltipBg: 'hsl(222.2 47.4% 10%)',
  tooltipText: 'hsl(210 40% 98%)',
  primary: 'hsl(217.2 91.2% 59.8%)',
  success: 'hsl(160 84.1% 45%)',
  destructive: 'hsl(0 72.2% 56%)',
  warning: 'hsl(32.1 94.6% 50%)',
  palette: [
    'hsl(217.2 91.2% 59.8%)',
    'hsl(160 84.1% 45%)',
    'hsl(32.1 94.6% 50%)',
    'hsl(0 72.2% 56%)',
    'hsl(262.1 83.3% 66%)',
    'hsl(330.4 81.2% 66%)',
    'hsl(188.7 94.5% 50%)',
    'hsl(215 20.2% 65.1%)',
  ],
  paletteSoft: [
    'hsla(217.2, 91.2%, 59.8%, 0.75)',
    'hsla(160, 84.1%, 45%, 0.75)',
    'hsla(32.1, 94.6%, 50%, 0.75)',
    'hsla(0, 72.2%, 56%, 0.75)',
    'hsla(262.1, 83.3%, 66%, 0.75)',
    'hsla(330.4, 81.2%, 66%, 0.75)',
    'hsla(188.7, 94.5%, 50%, 0.75)',
    'hsla(215, 20.2%, 65.1%, 0.75)',
  ],
};

export function getChartTheme(resolvedTheme: 'light' | 'dark'): ChartTheme {
  return resolvedTheme === 'dark' ? DARK : LIGHT;
}

function commonPlugins(theme: ChartTheme, showLegend: boolean) {
  return {
    legend: {
      display: showLegend,
      position: 'bottom' as const,
      align: 'start' as const,
      labels: {
        color: theme.muted,
        usePointStyle: true,
        pointStyle: 'circle' as const,
        boxWidth: 7,
        boxHeight: 7,
        padding: 18,
        font: { size: 11 },
      },
    },
    tooltip: {
      backgroundColor: theme.tooltipBg,
      titleColor: theme.tooltipText,
      bodyColor: theme.tooltipText,
      borderColor: theme.border,
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
      displayColors: true,
      boxWidth: 8,
      boxHeight: 8,
      usePointStyle: true,
    },
  };
}

export function lineChartOptions(theme: ChartTheme): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: commonPlugins(theme, true),
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: theme.muted, font: { size: 11 }, maxRotation: 0 },
      },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid, drawTicks: false },
        border: { display: false },
        ticks: { color: theme.muted, font: { size: 11 }, padding: 10, precision: 0 },
      },
    },
  };
}

export function barChartOptions(theme: ChartTheme): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: commonPlugins(theme, false),
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: theme.muted, font: { size: 11 }, maxRotation: 0 },
      },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid, drawTicks: false },
        border: { display: false },
        ticks: { color: theme.muted, font: { size: 11 }, padding: 10, precision: 0 },
      },
    },
  };
}

export function doughnutChartOptions(theme: ChartTheme): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: commonPlugins(theme, true),
  };
}
