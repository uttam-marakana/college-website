// Global styles load first so that page-level stylesheets imported by App override them.
import './styles/index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import ErrorBoundary from './components/common/ErrorBoundary';
import { SettingsProvider } from './components/common/SettingsContext';

// Pre-rendered HTML (for search engines and no-JavaScript visitors) is replaced by a fresh client render.
// Hydrating it produced attribute mismatches (e.g. active navigation state), so we avoid hydration.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);
