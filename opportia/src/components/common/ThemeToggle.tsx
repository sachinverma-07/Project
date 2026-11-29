import { useTheme } from '../../context/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-op-secondary btn-sm d-inline-flex align-items-center gap-1"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} mode`}
    >
      <i className={`bi ${isDark ? 'bi-sun-fill text-warning' : 'bi-moon-stars-fill'}`} />
      <span className="d-none d-sm-inline">{isDark ? 'Light' : 'Dark'}</span>
    </button>
  );
}
