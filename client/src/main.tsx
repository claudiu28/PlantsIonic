import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import {AuthProvider} from "./provider/AuthProvider";
import { defineCustomElements } from '@ionic/pwa-elements/loader';

defineCustomElements(window).then();

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(
  <React.StrictMode>
      <AuthProvider>
          <App />
      </AuthProvider>
  </React.StrictMode>
);