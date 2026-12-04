// Server entry used only at build time to pre-render public pages.
import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom/server';
import App from './app/App';
import ErrorBoundary from './components/common/ErrorBoundary';
import { SettingsProvider } from './components/common/SettingsContext';
import { seoRoutes } from './config/seo';
import { site } from './config/site';
import { programs, departments } from './data/academics';

// Every public page to pre-render: static routes plus detail pages backed by verified static data.
export function getPages() {
  const statics = Object.entries(seoRoutes).map(([path, seo]) => ({ ...seo, path }));
  const details = [
    ...programs.map((p) => ({ path: `/programs/${p.id}`, title: p.title, description: p.summary })),
    ...departments.map((d) => ({ path: `/departments/${d.id}`, title: d.title, description: d.summary })),
  ];
  const semesters = programs.flatMap((c) =>
    (c.semesters ?? []).map((s) => ({
      path: `/programs/${c.id}/${s.id}`,
      title: `${c.title}, ${s.name}`,
      description: `${s.name} of ${c.title}: subjects, languages used and where the skills help.`,
    })),
  );
  return [...statics, ...details, ...semesters].map((p) => ({
    ...p,
    title: p.title,
    description: p.description ?? site.description,
  }));
}

export async function renderPage(url) {
  const { prelude } = await prerender(
    <StrictMode>
      <ErrorBoundary>
        <StaticRouter location={url}>
          <SettingsProvider>
            <App />
          </SettingsProvider>
        </StaticRouter>
      </ErrorBoundary>
    </StrictMode>,
  );
  return new Response(prelude).text();
}
