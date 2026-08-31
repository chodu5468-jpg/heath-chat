import { DevMark, HearthMark } from './Logo';
import { SunIcon, MoonIcon } from './icons';
import { useTheme } from '../context/ThemeContext';
import '../styles/auth.css';

export default function AuthLayout({ brandKicker, brandHeadline, brandBody, children }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="auth-shell">
      <section className="auth-brand">
        <div className="auth-brand__top">
          <DevMark onDarkPanel />
        </div>

        <div className="auth-brand__bubbles" aria-hidden="true">
          <span className="bubble bubble--a" />
          <span className="bubble bubble--b" />
          <span className="bubble bubble--c" />
        </div>

        <div className="auth-brand__copy">
          <div className="auth-brand__mark">
            <HearthMark size={26} />
            <span>Hearth</span>
          </div>
          <p className="auth-brand__kicker">{brandKicker}</p>
          <h1 className="auth-brand__headline">{brandHeadline}</h1>
          <p className="auth-brand__body">{brandBody}</p>
        </div>
      </section>

      <section className="auth-form-panel">
        <button
          type="button"
          className="theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>

        <div className="auth-form-panel__inner">{children}</div>
      </section>
    </div>
  );
}
