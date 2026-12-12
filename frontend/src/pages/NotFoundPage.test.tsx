import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import NotFoundPage from './NotFoundPage';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/ruta-inexistente']}>
      <Routes>
        <Route path="/" element={<div>Inicio</div>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('NotFoundPage', () => {
  it('muestra el mensaje de página no encontrada', () => {
    renderPage();

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });

  it('permite volver al inicio', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('link', { name: /volver al inicio/i }));

    expect(screen.getByText('Inicio')).toBeInTheDocument();
  });
});
