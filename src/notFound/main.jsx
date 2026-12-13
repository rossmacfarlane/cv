import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import './notFound.css';
import NotFound from './NotFound.jsx';
import { startAnalytics } from '../utils/analytics';
import { startComeBack } from '../utils/comeBack';

startAnalytics();
startComeBack();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <NotFound />
  </StrictMode>,
);
