import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { CloseIcon, SunIcon, MoonIcon } from './icons';

const SWATCHES = [
  { label: 'Default', value: '' },
  { label: 'Warm sand', value: '#e9dcc3' },
  { label: 'Deep moss', value: '#1f2a22' },
  { label: 'Dusty clay', value: '#caa08c' },
  { label: 'Soft slate', value: '#3a4048' },
  { label: 'Parchment', value: '#f6ecd9' }
];

function isUrl(value) {
  return /^https?:\/\//i.test(value.trim());
}

export default function ThemeControls({ onClose }) {
  const { theme, setTheme, customBg, setCustomBg } = useTheme();
  const [urlDraft, setUrlDraft] = useState(isUrl(customBg || '') ? customBg : '');
  const [hexDraft, setHexDraft] = useState(!isUrl(customBg || '') ? customBg || '' : '');

  function applyUrl(e) {
    e.preventDefault();
    if (urlDraft.trim()) setCustomBg(urlDraft.trim());
  }

  function applyHex(value) {
    setHexDraft(value);
    setCustomBg(value);
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="modal" role="dialog" aria-label="Appearance settings" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h3>Appearance</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>

        <div className="modal__section">
          <p className="modal__label">Theme</p>
          <div className="theme-pick">
            <button
              type="button"
              className={`theme-pick__opt ${theme === 'light' ? 'theme-pick__opt--active' : ''}`}
              onClick={() => setTheme('light')}
            >
              <SunIcon /> Light
            </button>
            <button
              type="button"
              className={`theme-pick__opt ${theme === 'dark' ? 'theme-pick__opt--active' : ''}`}
              onClick={() => setTheme('dark')}
            >
              <MoonIcon /> Dark
            </button>
          </div>
        </div>

        <div className="modal__section">
          <p className="modal__label">Chat background</p>
          <div className="swatch-grid">
            {SWATCHES.map((s) => (
              <button
                key={s.label}
                type="button"
                title={s.label}
                className={`swatch ${customBg === s.value ? 'swatch--active' : ''}`}
                style={{ background: s.value || 'var(--color-bg)' }}
                onClick={() => applyHex(s.value)}
              />
            ))}
          </div>

          <div className="field modal__field">
            <label htmlFor="hexInput">Custom color</label>
            <input
              id="hexInput"
              type="text"
              placeholder="#2b3a32"
              value={hexDraft}
              onChange={(e) => applyHex(e.target.value)}
            />
          </div>

          <form className="field modal__field" onSubmit={applyUrl}>
            <label htmlFor="urlInput">Image URL</label>
            <div className="modal__url-row">
              <input
                id="urlInput"
                type="text"
                placeholder="https://…"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
              />
              <button type="submit" className="btn btn-ghost">
                Set
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
