import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// the base styles load first, so page styles (workout.css, photos.css, demo.css...) can build on them
import './styles/app.css';
import { App } from './App';
import { bootCloud } from './lib/cloud';
import { setUpInstall } from './lib/install';

// a host without rewrite rules sends unknown /app/ paths to 404.html, which comes back here as /app/?to=<path>
const to = new URLSearchParams(location.search).get('to');
if (to && to.startsWith('/app/') && !to.startsWith('//')) history.replaceState(null, '', to);

setUpInstall();
bootCloud();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename="/app">
      <App />
    </BrowserRouter>
  </StrictMode>,
);
