import React, { useEffect, useState, useRef } from "react";
import ThemeToggle from "./components/ThemeToggle";
import KpiSection from "./components/KpiSection";
import LineChart from "./components/LineChart";
import DataTable from "./components/DataTable";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { kpis as initialKpis, chartData as initialChartData, tableData as initialTableData } from "./data/dummyData";
import "./index.css";
import Onboarding from "./components/Onboarding";

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortableItem({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.8 : 1,
    zIndex: isDragging ? 40 : 'auto'
  };
  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div {...attributes} {...listeners} style={{ fontSize: 12, color: 'var(--muted)', cursor: 'grab' }}>☰</div>
      </div>
      {children}
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // app data in state so we can simulate updates
  const [kpis, setKpis] = useState(() => JSON.parse(localStorage.getItem("kpis")) || initialKpis);
  const [chartState, setChartState] = useState(() => JSON.parse(localStorage.getItem("chartData")) || initialChartData);
  const loadTableState = () => {
    try {
      const stored = JSON.parse(localStorage.getItem("tableData"));
      if (!Array.isArray(stored) || stored.length === 0) return initialTableData;
      const defaultMap = Object.fromEntries(initialTableData.map(r => [r.machineId || r.machine, r]));
      const storedMap = Object.fromEntries(stored.map(r => [r.machineId || r.machine, r]));
      // merge: take defaults and override with any stored values, then append any extra stored rows
      const merged = initialTableData.map(d => ({ ...d, ...(storedMap[d.machineId] || storedMap[d.machine] || {}) }));
      const extra = stored.filter(r => !((r.machineId || r.machine) in defaultMap));
      const result = merged.concat(extra);
      if (JSON.stringify(result) !== JSON.stringify(stored)) {
        localStorage.setItem("tableData", JSON.stringify(result));
        try { toast.info("Table data migrated to latest format"); } catch (e) { }
      }
      return result;
    } catch (e) {
      return initialTableData;
    }
  };
  const [tableState, setTableState] = useState(loadTableState);

  // If stored table is missing rows (older shape), auto-migrate on mount to include default machines
  React.useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("tableData")) || [];
      if (Array.isArray(stored) && stored.length < initialTableData.length) {
        const defaultMap = Object.fromEntries(initialTableData.map(r => [r.machineId || r.machine, r]));
        const storedMap = Object.fromEntries(stored.map(r => [r.machineId || r.machine, r]));
        const merged = initialTableData.map(d => ({ ...d, ...(storedMap[d.machineId] || storedMap[d.machine] || {}) }));
        const extra = stored.filter(r => !((r.machineId || r.machine) in defaultMap));
        const result = merged.concat(extra);
        setTableState(result);
        localStorage.setItem("tableData", JSON.stringify(result));
        try { toast.info("Table data auto-migrated to include missing machines"); } catch (e) { }
      }
    } catch (e) { }
  }, []);

  const [widgets, setWidgets] = useState(() => JSON.parse(localStorage.getItem("widgets")) || ["kpis", "chart", "table"]);

  const playRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const simulateInterval = 2000; // ms

  const [showTour, setShowTour] = useState(false);
  useEffect(() => {
    const seen = localStorage.getItem('seenTour');
    if (!seen) setShowTour(true);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (startDate && endDate) {
      toast.info(`Filter applied: ${startDate} → ${endDate}`);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    localStorage.setItem("kpis", JSON.stringify(kpis));
    localStorage.setItem("chartData", JSON.stringify(chartState));
    localStorage.setItem("tableData", JSON.stringify(tableState));
  }, [kpis, chartState, tableState]);

  // simulate realtime updates
  useEffect(() => {
    if (!isPlaying) return;
    playRef.current = setInterval(() => {
      // update chart: add a new day label and random delta
      setChartState((prev) => {
        const lastLabel = prev.labels[prev.labels.length - 1];
        const nextDate = new Date(lastLabel);
        nextDate.setDate(nextDate.getDate() + 1);
        const nextLabel = nextDate.toISOString().slice(0, 10);
        const lastValue = prev.values[prev.values.length - 1] ?? 0;
        const nextValue = Math.max(0, Math.round(lastValue + (Math.random() * 10 - 5)));
        const labels = prev.labels.concat([nextLabel]).slice(-60);
        const values = prev.values.concat([nextValue]).slice(-60);
        return { labels, values };
      });

      // update kpis: small variation on last trend
      setKpis((prev) => prev.map(k => {
        const last = (k.trend && k.trend.length) ? k.trend[k.trend.length - 1] : (typeof k.value === 'number' ? k.value : 0);
        const change = Math.round(Math.random() * 3 - 1);
        const next = Math.max(0, last + change);
        const trend = (k.trend || []).concat([next]).slice(-12);
        const value = typeof k.value === 'number' ? next : (String(next) + (String(k.value).replace(/[\d,.]/g, "").trim() ? ' ' + String(k.value).replace(/[^a-zA-Z% ]/g, '') : ''));
        return { ...k, trend, value };
      }));
    }, simulateInterval);

    return () => clearInterval(playRef.current);
  }, [isPlaying]);

  // dnd-kit based sorting handler
  const onDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = widgets.indexOf(active.id.toString());
    const newIndex = widgets.indexOf(over.id.toString());
    const next = arrayMove(widgets, oldIndex, newIndex);
    setWidgets(next);
    localStorage.setItem("widgets", JSON.stringify(next));
    toast.success("Layout updated");
  };

  const setPreset = (type) => {
    const now = new Date();
    const lastLabel = chartState.labels[chartState.labels.length - 1];
    // For 'today' use the actual current date; for others prefer chart end if present, otherwise now
    const end = (type === 'today') ? now : (lastLabel ? new Date(lastLabel) : now);
    let start;
    if (type === 'today') { start = new Date(end); }
    if (type === '7d') { start = new Date(end); start.setDate(end.getDate() - 6); }
    if (type === '30d') { start = new Date(end); start.setDate(end.getDate() - 29); }
    if (type === 'all') { setStartDate(''); setEndDate(''); return; }
    setStartDate(start.toISOString().slice(0, 10));
    setEndDate(end.toISOString().slice(0, 10));
  };
  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); setIsPlaying(p => !p); }
      if (e.key.toLowerCase() === 'e') { window.dispatchEvent(new Event('export-kpis')); }
      if (e.key === '/') { e.preventDefault(); window.dispatchEvent(new Event('focus-table-search')); }
      if (e.key.toLowerCase() === 'p') { setIsPlaying(p => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []); const renderWidget = (id) => {
    if (id === "kpis") return <KpiSection kpis={kpis} />;
    if (id === "chart") return <LineChart chartData={chartState} startDate={startDate} endDate={endDate} />;
    if (id === "table") return <DataTable tableData={tableState} startDate={startDate} endDate={endDate} />;
    return null;
  };

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1>Command Center Dashboard</h1>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <label style={{ fontSize: 14, color: "var(--muted)" }}>From:</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <label style={{ fontSize: 14, color: "var(--muted)" }}>To:</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

          <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginLeft: 6 }}>
            <button className="theme-toggle-btn" onClick={() => setPreset('today')}>Today</button>
            <button className="theme-toggle-btn" onClick={() => setPreset('7d')}>7d</button>
            <button className="theme-toggle-btn" onClick={() => setPreset('30d')}>30d</button>
            <button className="theme-toggle-btn" onClick={() => setPreset('all')}>All</button>
          </div>

          <ThemeToggle theme={theme} setTheme={setTheme} />

          <div style={{ display: 'flex', gap: 6, marginLeft: 6, alignItems: 'center' }}>
            <button className="theme-toggle-btn" onClick={() => setIsPlaying(p => !p)}>{isPlaying ? 'Pause' : 'Play'}</button>
            {isPlaying && <div className="live-badge">LIVE</div>}
            <button className="theme-toggle-btn" onClick={() => setShowTour(true)}>Take tour</button>
          </div>
        </div>
      </div>

      <DndContext sensors={useSensors(useSensor(PointerSensor))} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={widgets} strategy={verticalListSortingStrategy}>
          {widgets.map((w, idx) => (
            <SortableItem key={w} id={w}>
              <div style={{ marginBottom: 16 }}>
                {renderWidget(w)}
              </div>
            </SortableItem>
          ))}
        </SortableContext>
      </DndContext>

      <Onboarding open={showTour} onClose={() => { setShowTour(false); localStorage.setItem('seenTour', '1'); }} />

      <ToastContainer position="top-right" autoClose={2500} />
    </div>
  );
}

export default App;
