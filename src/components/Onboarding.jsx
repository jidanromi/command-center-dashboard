import React, { useState, useEffect } from 'react';
import Modal from './Modal';

const steps = [
    { title: 'Welcome', body: 'Welcome to the Command Center Dashboard — a quick tour will show important features.' },
    { title: 'Filters', body: 'Use the Today / 7d / 30d buttons to quickly filter the charts and table.' },
    { title: 'KPIs', body: 'Open details for any KPI using the 👁️ button to see a larger chart and stats.' },
    { title: 'Realtime', body: 'Press Play (or Space) to simulate real-time updates. Press Pause to stop.' },
    { title: 'Shortcuts', body: "Keyboard shortcuts: Space to Play/Pause, 'E' to export KPI CSV, '/' to focus table search." }
];

function Onboarding({ open, onClose }) {
    const [idx, setIdx] = useState(0);

    useEffect(() => {
        if (!open) setIdx(0);
    }, [open]);

    if (!open) return null;
    return (
        <Modal title={`Tour — ${steps[idx].title}`} onClose={onClose}>
            <p>{steps[idx].body}</p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button className="theme-toggle-btn" onClick={() => { setIdx(i => Math.max(0, i - 1)); }}>Back</button>
                {idx < steps.length - 1 ? (
                    <button className="theme-toggle-btn" onClick={() => setIdx(i => i + 1)}>Next</button>
                ) : (
                    <button className="theme-toggle-btn" onClick={() => { localStorage.setItem('seenTour', '1'); onClose(); }}>Finish</button>
                )}
            </div>
        </Modal>
    );
}

export default Onboarding;
