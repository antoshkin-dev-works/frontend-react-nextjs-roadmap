// Общая настройка тестов проекта — инструмент, а не код приложения.
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Без cleanup следующий тест увидит разметку предыдущего: Testing Library
// очищает DOM после каждого теста, только если ей передали глобальный
// afterEach. У нас импорты явные, поэтому очистку зовём сами.
afterEach(() => {
  cleanup();
});
