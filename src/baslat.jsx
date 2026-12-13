import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './stiller/degiskenler.css';
import './stiller/genel.css';
import Uygulama from './Uygulama';

createRoot(document.getElementById('kok')).render(
  <StrictMode>
    <Uygulama />
  </StrictMode>
);
