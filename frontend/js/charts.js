/**
 * Chart.js Helper Module
 * Provides chart initialization and update functions
 */

export function initCharts() {
  // Chart.js is loaded via CDN, this module provides helper functions
  // Actual chart initialization happens in admin.js
}

export function updateChart(chartInstance, data, type = 'count') {
  if (!chartInstance || !data) return;

  if (type === 'revenue') {
    chartInstance.data.labels = data.map(d => d.date);
    chartInstance.data.datasets[0].data = data.map(d => d.revenue);
  } else {
    chartInstance.data.labels = data.map(d => d.date);
    chartInstance.data.datasets[0].data = data.map(d => d.count);
  }

  chartInstance.update('none');
}

export function createChart(ctx, config) {
  if (typeof Chart === 'undefined') {
    console.warn('Chart.js not loaded');
    return null;
  }
  return new Chart(ctx, config);
}

export function destroyChart(chartInstance) {
  if (chartInstance) {
    chartInstance.destroy();
  }
}

export const CHART_COLORS = {
  primary: '#ff3d81',
  secondary: '#8b3dff',
  accent: '#22d3ee',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  primaryLight: 'rgba(255, 61, 129, 0.1)',
  secondaryLight: 'rgba(139, 61, 255, 0.1)',
  accentLight: 'rgba(34, 211, 238, 0.1)',
  successLight: 'rgba(34, 197, 94, 0.1)',
  warningLight: 'rgba(245, 158, 11, 0.1)',
  dangerLight: 'rgba(239, 68, 68, 0.1)'
};

export const GRADIENTS = {
  primary: (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(255, 61, 129, 0.4)');
    gradient.addColorStop(1, 'rgba(255, 61, 129, 0)');
    return gradient;
  },
  secondary: (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(139, 61, 255, 0.4)');
    gradient.addColorStop(1, 'rgba(139, 61, 255, 0)');
    return gradient;
  },
  success: (ctx) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(34, 197, 94, 0.4)');
    gradient.addColorStop(1, 'rgba(34, 197, 94, 0)');
    return gradient;
  }
};