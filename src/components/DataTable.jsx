import React, { useMemo, useState } from "react";
import { tableData as defaultTableData } from "../data/dummyData";
import { toast } from "react-toastify";

function downloadCSV(filename, rows) {
    if (!rows || !rows.length) return;
    const keys = Object.keys(rows[0]);
    const csv = [keys.join(",")].concat(rows.map(r => keys.map(k => `"${String(r[k] ?? "")}"`).join(","))).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function DataTable({ tableData, startDate, endDate }) {
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const pageSize = 5;

    const dataSource = tableData || defaultTableData;

    // focus search when event is fired
    const searchRef = React.useRef(null);
    React.useEffect(() => {
        const onFocus = () => searchRef.current?.focus();
        const onExport = () => handleExport();
        window.addEventListener('focus-table-search', onFocus);
        window.addEventListener('export-table', onExport);
        return () => {
            window.removeEventListener('focus-table-search', onFocus);
            window.removeEventListener('export-table', onExport);
        };
    }, []);

    const filtered = useMemo(() => {
        let rows = dataSource;
        if (startDate && endDate) {
            const s = new Date(startDate);
            const e = new Date(endDate);
            rows = rows.filter((r) => {
                if (!r.lastCheckDate) return false;
                const d = new Date(r.lastCheckDate);
                return d >= s && d <= e;
            });
        }
        if (query) {
            const q = query.toLowerCase();
            rows = rows.filter(r => {
                const combined = Object.values(r).map(v => {
                    if (v === null || v === undefined) return '';
                    if (typeof v === 'object') return JSON.stringify(v);
                    return String(v);
                }).join(' ');
                return combined.toLowerCase().includes(q);
            });
        }
        return rows;
    }, [dataSource, startDate, endDate, query]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

    // keep page within valid bounds when filtered/size changes
    React.useEffect(() => {
        if (page > totalPages) setPage(totalPages);
        if (page < 1) setPage(1);
    }, [page, totalPages]);

    const handleExport = () => {
        downloadCSV("table-export.csv", filtered);
        toast.success("CSV exported");
    };

    return (
        <div style={{ background: "var(--card)", padding: 12, borderRadius: 8 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
                <input ref={searchRef} placeholder="Search table..." value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
                <button onClick={handleExport} className="theme-toggle-btn">Export CSV</button>
            </div>

            <table className="data-table">
                <thead>
                    <tr>
                        <th>Machine</th>
                        <th>Location</th>
                        <th>Uptime</th>
                        <th>Next Maintenance</th>
                        <th>Status</th>
                        <th>Last Check</th>
                    </tr>
                </thead>
                <tbody>
                    {pageRows.map((row, i) => {
                        const machine = row.machineId || row.machine || '—';
                        const location = row.location || row.loc || '—';
                        const uptimeVal = row.uptimePct ?? row.uptime;
                        const uptime = uptimeVal !== undefined && uptimeVal !== null ? `${uptimeVal}%` : '—';
                        const nextMaintenance = row.nextMaintenance || row.maintenance || '—';
                        const status = row.status || '—';
                        const severity = row.severity || 'ok';
                        const lastCheck = row.lastCheck || (row.lastCheckDate ? new Date(row.lastCheckDate).toLocaleDateString() : '—');
                        return (
                            <tr key={i}>
                                <td>{machine}</td>
                                <td>{location}</td>
                                <td>{uptime}</td>
                                <td>{nextMaintenance}</td>
                                <td><span className={`badge badge-${severity}`}>{status}</span></td>
                                <td>{lastCheck}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{filtered.length} rows</div>
                <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <button className="theme-toggle-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1} title="Previous page">Prev</button>
                    <div style={{ fontSize: 12 }}>{page} / {totalPages}</div>
                    <button className="theme-toggle-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} title="Next page">Next</button>
                </div>
            </div>
        </div>
    );
}

export default DataTable;
