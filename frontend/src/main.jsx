import React from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';
import App from './App';
import { PromptProvider } from './context/PromptContext';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <PromptProvider>
            <App />
        </PromptProvider>
    </React.StrictMode>
);
