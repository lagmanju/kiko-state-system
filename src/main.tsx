import { createRoot } from 'react-dom/client';
import tokens from '../data/kiko-tokens.json';
import App from './App';
import './styles.css';

// Brand colors come from kiko-tokens.json as CSS variables (--navy, --lavender, ...).
for (const [k, v] of Object.entries(tokens.color)) document.documentElement.style.setProperty(`--${k}`, v);

createRoot(document.getElementById('root')!).render(<App />);
