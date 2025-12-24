import React, { useRef, useState } from "react";
import { Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip
} from "chart.js";
// chartData may be passed in via props; fallback to dummyData
import { chartData as defaultChartData } from "../data/dummyData";
import Modal from "./Modal";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

function LineChart({ chartData, startDate, endDate }) {
    const chartRef = useRef();
    const [modalData, setModalData] = useState(null);

    const dataSource = chartData || defaultChartData;

    let labels = dataSource.labels;
    let values = dataSource.values;

    if (startDate && endDate) {
        const s = new Date(startDate);
        const e = new Date(endDate);
        const filtered = dataSource.labels
            .map((label, i) => ({ label, value: dataSource.values[i] }))
            .filter((item) => {
                const d = new Date(item.label);
                return d >= s && d <= e;
            });

        labels = filtered.map((f) => f.label);
        values = filtered.map((f) => f.value);
    }

    // main data + optional baseline and anomaly highlighting
    const mainPointBg = values.map((v, i) => {
        const a = dataSource.anomalies && dataSource.anomalies.find(x => x.date === labels[i]);
        return a ? (a.severity === 'critical' ? '#ef4444' : '#f59e0b') : 'rgba(0,0,0,0)';
    });

    const data = {
        labels,
        datasets: [
            {
                label: "Energy Usage",
                data: values,
                borderColor: "var(--accent)",
                tension: 0.3,
                fill: false,
                pointBackgroundColor: mainPointBg,
                pointRadius: mainPointBg.map(c => (c === 'rgba(0,0,0,0)' ? 0 : 6))
            },
            ...(dataSource.baseline ? [{ label: 'Baseline', data: dataSource.baseline, borderColor: 'rgba(255,255,255,0.14)', borderDash: [6, 4], pointRadius: 0, tension: 0.2 }] : [])
        ]
    };

    const handleClick = (evt, elements) => {
        if (!elements || !elements.length) return;
        const idx = elements[0].index;
        const label = labels[idx];
        const value = values[idx];
        const a = dataSource.anomalies && dataSource.anomalies.find(x => x.date === label);
        setModalData({ label, value, anomaly: a });
    };

    return (
        <div className="chart">
            <Line ref={chartRef} data={data} options={{ onClick: handleClick }} />
            {modalData && <Modal title={`Details: ${modalData.label}`} onClose={() => setModalData(null)}>
                <p><strong>Date:</strong> {modalData.label}</p>
                <p><strong>Value:</strong> {modalData.value}</p>
            </Modal>}
        </div>
    );
}

export default LineChart;
