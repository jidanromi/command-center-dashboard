// richer demo data with deterministic pseudo-random generator so demos are repeatable
const seedRandom = (seed = 42) => {
    let s = seed % 2147483647;
    return () => (s = s * 16807 % 2147483647) / 2147483647;
};

function genDates(days = 30, end = new Date()) {
    const labels = [];
    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(end);
        d.setDate(end.getDate() - i);
        labels.push(d.toISOString().slice(0, 10));
    }
    return labels;
}

function genSeries(days = 30, base = 100, volatility = 8, seed = 42) {
    const rnd = seedRandom(seed);
    let v = base;
    const out = [];
    for (let i = 0; i < days; i++) {
        v = Math.max(0, Math.round(v + (rnd() - 0.5) * volatility * 2));
        out.push(v);
    }
    return out;
}

// Chart: 90 days with baseline and a few deterministic anomalies
const CHART_DAYS = 90;
const chartLabels = genDates(CHART_DAYS, new Date());
const chartValues = genSeries(CHART_DAYS, 120, 10, 1234);
const baseline = chartLabels.map((_, i) => 110 + Math.round(Math.sin(i / 14) * 8));
// anomalies: pick a few indices deterministically
const anomalies = [10, 25, 43, 60, 75].map((i) => ({ date: chartLabels[i], value: chartValues[i], severity: i % 3 === 0 ? 'critical' : 'warning' }));

export const chartData = {
    labels: chartLabels,
    values: chartValues,
    baseline,
    anomalies
};

// KPI data: each KPI has unit, target, threshold, trend (last 30), lastUpdated, category, owner
export const kpis = [
    {
        title: 'Active Machines',
        value: 18,
        unit: '',
        target: 22,
        threshold: 4, // acceptable deviation
        trend: genSeries(30, 14, 3, 11),
        lastUpdated: new Date().toISOString(),
        category: 'Infrastructure',
        owner: 'Ops',
        icon: 'machine'
    },
    {
        title: 'Open Issues',
        value: 5,
        unit: '',
        target: 2,
        threshold: 3,
        trend: genSeries(30, 6, 4, 21),
        lastUpdated: new Date().toISOString(),
        category: 'Support',
        owner: 'QA',
        icon: 'issue'
    },
    {
        title: 'Energy Usage',
        value: '124 kWh',
        unit: 'kWh',
        target: 150,
        threshold: 20,
        trend: genSeries(30, 128, 12, 31),
        lastUpdated: new Date().toISOString(),
        category: 'Energy',
        owner: 'Plant',
        icon: 'energy'
    },
    {
        title: 'Throughput',
        value: 420,
        unit: 'units/day',
        target: 480,
        threshold: 40,
        trend: genSeries(30, 390, 25, 41),
        lastUpdated: new Date().toISOString(),
        category: 'Production',
        owner: 'Line A',
        icon: 'speed'
    }
];

// Table data: more rows and fields for realistic filtering and badges
export const tableData = [
    { machineId: 'CNC-01', machine: 'CNC-01', location: 'Sector 1', uptimePct: 98, nextMaintenance: '2026-01-10', status: 'Running', severity: 'ok', lastCheck: '10:30', lastCheckDate: chartLabels[chartLabels.length - 1] },
    { machineId: 'CNC-02', machine: 'CNC-02', location: 'Sector 1', uptimePct: 84, nextMaintenance: '2026-01-08', status: 'Stopped', severity: 'warning', lastCheck: '09:15', lastCheckDate: chartLabels[chartLabels.length - 2] },
    { machineId: 'CNC-03', machine: 'CNC-03', location: 'Sector 2', uptimePct: 72, nextMaintenance: '2025-12-29', status: 'Maintenance', severity: 'critical', lastCheck: '2025-12-23', lastCheckDate: chartLabels[chartLabels.length - 3] },
    { machineId: 'CNC-04', machine: 'CNC-04', location: 'Sector 2', uptimePct: 95, nextMaintenance: '2026-02-01', status: 'Running', severity: 'ok', lastCheck: '11:00', lastCheckDate: chartLabels[chartLabels.length - 1] },
    { machineId: 'CNC-05', machine: 'CNC-05', location: 'Sector 3', uptimePct: 88, nextMaintenance: '2026-01-20', status: 'Running', severity: 'ok', lastCheck: '08:45', lastCheckDate: chartLabels[chartLabels.length - 5] },
    { machineId: 'CNC-06', machine: 'CNC-06', location: 'Sector 3', uptimePct: 60, nextMaintenance: '2025-12-31', status: 'Stopped', severity: 'warning', lastCheck: 'Yesterday', lastCheckDate: chartLabels[chartLabels.length - 4] },
    { machineId: 'CNC-07', machine: 'CNC-07', location: 'Sector 4', uptimePct: 92, nextMaintenance: '2026-02-15', status: 'Running', severity: 'ok', lastCheck: 'Today', lastCheckDate: chartLabels[chartLabels.length - 1] },
    { machineId: 'CNC-08', machine: 'CNC-08', location: 'Sector 5', uptimePct: 70, nextMaintenance: '2026-01-05', status: 'Maintenance', severity: 'critical', lastCheck: '2 days ago', lastCheckDate: chartLabels[chartLabels.length - 6] }
];

// Per-machine time series (for export or per-machine charts)
export const machines = [
    { id: 'CNC-01', name: 'CNC-01', series: { labels: genDates(30), values: genSeries(30, 80, 10, 101) } },
    { id: 'CNC-02', name: 'CNC-02', series: { labels: genDates(30), values: genSeries(30, 72, 12, 102) } },
    { id: 'CNC-03', name: 'CNC-03', series: { labels: genDates(30), values: genSeries(30, 68, 14, 103) } },
    { id: 'CNC-04', name: 'CNC-04', series: { labels: genDates(30), values: genSeries(30, 88, 9, 104) } },
    { id: 'CNC-05', name: 'CNC-05', series: { labels: genDates(30), values: genSeries(30, 96, 8, 105) } },
    { id: 'CNC-06', name: 'CNC-06', series: { labels: genDates(30), values: genSeries(30, 55, 18, 106) } },
    { id: 'CNC-07', name: 'CNC-07', series: { labels: genDates(30), values: genSeries(30, 92, 7, 107) } },
    { id: 'CNC-08', name: 'CNC-08', series: { labels: genDates(30), values: genSeries(30, 74, 11, 108) } }
];

// Alerts / events
export const alerts = [
    { time: new Date().toISOString(), severity: 'warning', message: 'CNC-02 stopped unexpectedly', relatedMachine: 'CNC-02' },
    { time: new Date(Date.now() - 1000 * 60 * 30).toISOString(), severity: 'info', message: 'Maintenance scheduled for CNC-03', relatedMachine: 'CNC-03' }
];
