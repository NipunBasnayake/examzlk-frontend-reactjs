import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
type Theme = 'light' | 'dark'; const ThemeContext = createContext({ theme: 'light' as Theme, toggleTheme: () => {} });
export function ThemeProvider({ children }: { children: ReactNode }) { const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('examz-theme') as Theme) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); useEffect(() => { document.documentElement.dataset.theme = theme; localStorage.setItem('examz-theme', theme); }, [theme]); return <ThemeContext.Provider value={{ theme, toggleTheme: () => setTheme(v => v === 'light' ? 'dark' : 'light') }}>{children}</ThemeContext.Provider>; }
export const useTheme = () => useContext(ThemeContext);
