import React from 'react'; import { createRoot } from 'react-dom/client'; import { BrowserRouter } from 'react-router-dom';
import '@fontsource/fira-sans-extra-condensed/500.css'; import '@fontsource/fira-sans-extra-condensed/600.css'; import '@fontsource/fira-sans-extra-condensed/700.css'; import '@fontsource/fira-sans-extra-condensed/800.css'; import '@fontsource/open-sans/400.css'; import '@fontsource/open-sans/500.css'; import '@fontsource/open-sans/600.css'; import '@fontsource/open-sans/700.css'; 
import './index.css'; import App from './App.jsx'; import { AuthProvider } from './auth.jsx';
createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>);
