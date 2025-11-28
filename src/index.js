import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; // <-- Tailwind import
import SmartGroceryApp from './SmartGroceryApp';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <SmartGroceryApp />
  </React.StrictMode>
);
