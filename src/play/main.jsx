import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PlayApp from './PlayApp.jsx';
import './play.css';
import { startAnalytics } from '../utils/analytics';
import { startComeBack } from '../utils/comeBack';

startAnalytics();
startComeBack();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PlayApp />
  </StrictMode>,
);
