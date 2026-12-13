import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../play/play.css';
import './terminal.css';
import TerminalPage from './TerminalPage.jsx';
import { startAnalytics } from '../utils/analytics';
import { startComeBack } from '../utils/comeBack';

startAnalytics();
startComeBack();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TerminalPage />
  </StrictMode>,
);
