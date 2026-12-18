import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/standard.css';
import './styles/global.css';
import Legal from './components/Legal';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Legal />
  </StrictMode>
);
