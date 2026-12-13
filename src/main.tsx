import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// the base styles load first, so page styles (workout.css, photos.css, demo.css...) can build on them
import './styles/app.css';
import { App } from './App';
import { bootCloud } from './lib/cloud';

bootCloud();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename="/app">
      <App />
    </BrowserRouter>
  </StrictMode>,
);
