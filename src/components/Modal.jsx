import { motion } from "framer-motion";

function Modal({ title, children, onClose }) {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <motion.div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h3 style={{ margin: 0 }}>{title}</h3>
                    <button className="theme-toggle-btn" onClick={onClose}>Close</button>
                </div>
                <div style={{ marginTop: 12 }}>{children}</div>
            </motion.div>
        </div>
    );
}

export default Modal;