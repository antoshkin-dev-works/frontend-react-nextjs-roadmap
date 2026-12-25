import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// Общие стили — раньше компонентов: при равной специфичности классов
// (.button и .trainer-controls__button) побеждает правило компонента,
// как в прототипе
import './styles/tokens.css';
import './styles/base.css';
import './styles/utilities.css';
import App from './App';

const container = document.getElementById('root');
if (!container) throw new Error('В index.html нет элемента #root');

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
