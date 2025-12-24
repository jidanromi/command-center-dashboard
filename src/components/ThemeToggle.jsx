function ThemeToggle({ theme, setTheme }) {
    const toggle = () => setTheme(theme === "dark" ? "light" : "dark");
    return (
        <button className="theme-toggle-btn" onClick={toggle} aria-label="Toggle theme">
            {theme === "dark" ? "Light" : "Dark"}
        </button>
    );
}

export default ThemeToggle;