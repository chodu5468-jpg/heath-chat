import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { api } from '../api';

const ThemeContext = createContext(null);

function systemPrefersDark() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function ThemeProvider({ children }) {
  const { token, user, updateUser } = useAuth();
  const [theme, setThemeState] = useState(
    () => localStorage.getItem('hearth_theme') || (systemPrefersDark() ? 'dark' : 'light')
  );
  const [customBg, setCustomBgState] = useState(() => localStorage.getItem('hearth_bg') || '');

  // Once the logged-in user's saved preferences arrive, they take over.
  useEffect(() => {
    if (user) {
      if (user.theme) setThemeState(user.theme);
      setCustomBgState(user.customBg || '');
    }
  }, [user]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('hearth_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (customBg) localStorage.setItem('hearth_bg', customBg);
    else localStorage.removeItem('hearth_bg');
  }, [customBg]);

  const setTheme = (next) => {
    setThemeState(next);
    if (token) {
      updateUser({ theme: next });
      api.updateMe(token, { theme: next }).catch(() => {});
    }
  };

  const setCustomBg = (next) => {
    setCustomBgState(next);
    if (token) {
      updateUser({ customBg: next });
      api.updateMe(token, { customBg: next }).catch(() => {});
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, customBg, setCustomBg }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
