import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PlayApp from './PlayApp.jsx';
import './play.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlayApp />
  </StrictMode>,
);
