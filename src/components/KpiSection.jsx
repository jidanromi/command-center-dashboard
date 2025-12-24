import React from "react";
import KpiCard from "./KpiCard";
import { kpis as defaultKpis } from "../data/dummyData";
import { toast } from "react-toastify";



function getIcon(name) {
    if (name === 'machine') return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 7h18v10H3z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" />
        </svg>
    );
    if (name === 'issue') return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 9v4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 17h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
        </svg>
    );
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 12h18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 3v18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
        </svg>
    );
}

function KpiSection({ kpis = defaultKpis }) {
    const handleExport = () => {
        // lightweight CSV export (header + values)
        const rows = [["title", "value"], ...kpis.map(k => [k.title, k.value])];
        const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kpis.csv';
        a.click();
        URL.revokeObjectURL(url);
        toast.success('KPIs exported');
    };

    React.useEffect(() => {
        const onExport = () => handleExport();
        window.addEventListener('export-kpis', onExport);
        return () => window.removeEventListener('export-kpis', onExport);
    }, [kpis]);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <h3 style={{ margin: 0 }}>Key Metrics</h3>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <button className="theme-toggle-btn" onClick={handleExport}>Export CSV</button>
                </div>
            </div>
            <div className="kpi-section">
                {kpis.map((kpi, i) => (
                    <KpiCard key={i} {...kpi} icon={getIcon(kpi.icon)} delay={i * 80} />
                ))}
            </div>
        </div>
    );
}

export default KpiSection;
