import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

function App() {
  return (
    <main>
      <h1>Sweety</h1>
      <p>Your blood glucose tracker is taking shape.</p>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
