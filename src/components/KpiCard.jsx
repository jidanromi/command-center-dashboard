import React, { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Line } from "react-chartjs-2";
import CountUp from "react-countup";
import { toast } from "react-toastify";
import Modal from "./Modal";
import html2canvas from "html2canvas";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Tooltip
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip);

function KpiCard({ title, value, trend, icon = null, delay = 0, lastUpdated, target, threshold }) {
    const [open, setOpen] = useState(false);

    const delta = trend && trend.length > 1 ? trend[trend.length - 1] - trend[0] : 0;
    const percent = trend && trend.length > 1 ? Math.round((delta / Math.max(1, trend[0])) * 100) : 0;
    const isUp = delta >= 0;

    const data = {
        labels: trend ? trend.map((_, i) => i) : [],
        datasets: [
            {
                data: trend || [],
                borderColor: isUp ? "var(--accent)" : "#ef4444",
                borderWidth: 2,
                fill: false,
                tension: 0.3,
                pointRadius: 0,
                pointHoverRadius: 4
            }
        ]
    };

    const smallOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "nearest", intersect: false },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } },
        elements: { point: { radius: 0, hoverRadius: 4 } }
    };

    const modalOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: true } },
        interaction: { mode: "index", intersect: false }
    };

    const stats = useMemo(() => {
        if (!trend || trend.length === 0) return null;
        const min = Math.min(...trend);
        const max = Math.max(...trend);
        const avg = Math.round(trend.reduce((a, b) => a + b, 0) / trend.length);
        return { min, max, avg };
    }, [trend]);

    // parse numeric part for animation
    const parseNumber = (v) => {
        if (typeof v === "number") return { num: v, suffix: "" };
        const m = String(v).match(/([\d,.]+)/);
        if (m) {
            const num = Number(m[0].replace(/,/g, ""));
            const suffix = String(v).replace(m[0], "").trim();
            return { num, suffix };
        }
        return { num: null, suffix: String(v) };
    };

    const { num, suffix } = parseNumber(value);

    const handleCopy = () => {
        navigator.clipboard?.writeText(String(value));
        toast.info(`${title} value copied`);
    };

    return (
        <motion.div
            className="kpi-card"
            role="region"
            aria-label={title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: delay / 1000 }}
            whileHover={{ y: -6, scale: 1.02 }}
            layout
            style={{ willChange: 'transform, opacity' }}
        >
            <div className="meta">
                <div style={{ display: "flex", alignItems: "center" }}>
                    <div className="icon" aria-hidden>{icon || (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 3v18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
                            <path d="M3 12h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
                        </svg>
                    )}</div>
                    <p className="title" style={{ margin: 0 }}>{title}</p>
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <div className={`kpi-delta ${isUp ? "up" : "down"}`}>{isUp ? "▲" : "▼"} {Math.abs(percent)}%</div>
                </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <h2 style={{ margin: "8px 0" }}>
                        {num !== null ? <CountUp end={num} duration={1.2} separator="," /> : value}
                        {suffix ? ` ${suffix}` : ""}
                    </h2>

                    <div style={{ flex: '0 0 auto' }}>
                        <div style={{ fontSize: 12, color: 'var(--muted)', textAlign: 'right' }}>{typeof value === 'string' && value.includes('kWh') ? 'kWh' : ''}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>Updated: {new Date(lastUpdated || Date.now()).toLocaleDateString()}</div>
                    </div>

                </div>

                <div style={{ marginTop: 8 }}>
                    {typeof target !== 'undefined' && num !== null && (
                        <div className="progress" aria-hidden>
                            <div className="progress-bar" style={{ width: `${Math.min(100, Math.round((num / target) * 100))}%`, background: (num < (target - (threshold || 0)) ? 'var(--accent)' : (num < target ? '#f59e0b' : '#ef4444')) }} />
                        </div>
                    )}

                    <div className="actions" style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}>
                        <button className="icon-btn" title="Copy value" aria-label={`Copy ${title} value`} onClick={handleCopy}>📋</button>
                        <button className="icon-btn" title="View details" aria-label={`View ${title} details`} onClick={() => setOpen(true)}>👁️</button>
                    </div>
                </div>
            </div>

            {trend && (
                <div className="sparkline" style={{ height: 48 }}>
                    <Line data={data} options={smallOptions} />
                </div>
            )}

            {open && (
                <Modal title={`${title} — details`} onClose={() => setOpen(false)}>
                    <motion.div style={{ height: 260 }} className="chart-large" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.28 }}>
                        <Line data={data} options={modalOptions} />
                    </motion.div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <button className="theme-toggle-btn" onClick={() => {
                            const el = document.querySelector('.chart-large');
                            if (!el) return;
                            html2canvas(el, { backgroundColor: null }).then(canvas => {
                                canvas.toBlob(blob => {
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = `${title.replace(/\s+/g, '_').toLowerCase()}_chart.png`;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                });
                            });
                        }}>Download PNG</button>
                        <button className="theme-toggle-btn" onClick={() => window.dispatchEvent(new Event('export-kpis'))}>Export KPIs</button>
                    </div>
                    {stats && (
                        <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                            <div className="small muted">Min: <strong>{stats.min}</strong></div>
                            <div className="small muted">Avg: <strong>{stats.avg}</strong></div>
                            <div className="small muted">Max: <strong>{stats.max}</strong></div>
                        </div>
                    )}
                </Modal>
            )}
        </motion.div>
    );
}

export default KpiCard;
