import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('отрисовывает приложение без ошибок', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Фронтенд-карточки' }),
    ).toBeInTheDocument();
  });
});
