import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@legend-ui/core/legend.css';
import '@legend-ui/react/styles.css';
import './docs.css';
import { App } from './App';
import { exampleById, examples } from './examples';

declare global {
  interface Window {
    __LG_EXAMPLES__?: Array<{ id: string; overlay: boolean; page: boolean }>;
  }
}

const params = new URLSearchParams(location.search);
const exampleId = params.get('example');

function storedTheme(): 'dark' | 'light' {
  try {
    return localStorage.getItem('legend-theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}
const theme = params.get('theme') === 'light' ? 'light' : params.get('theme') === 'dark' ? 'dark' : storedTheme();
document.documentElement.dataset.theme = theme;

/** `?example=<id>&theme=light&open=1` renders one example on its own, for the browser checks. */
function Harness({ id }: { id: string }) {
  if (id === '__index') {
    window.__LG_EXAMPLES__ = examples.map((e) => ({ id: e.id, overlay: Boolean(e.overlay), page: Boolean(e.page) }));
    return <main data-lg-ready="">Example index</main>;
  }
  const example = exampleById(id);
  if (!example) return <main data-lg-ready="">No example called "{id}".</main>;
  const content = example.render({ open: params.get('open') === '1' });
  if (example.page) return <div data-lg-ready="">{content}</div>;
  return (
    <main className="docs-harness" data-lg-ready="">
      <h1 className="lgd-visually-hidden">{example.title}</h1>
      {content}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>{exampleId ? <Harness id={exampleId} /> : <App initialTheme={theme} />}</StrictMode>,
);
