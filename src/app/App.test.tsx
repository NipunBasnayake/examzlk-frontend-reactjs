import { render, screen } from '@testing-library/react';
import { App } from './App';
test('renders EXAMZ.LK foundation screen', () => { render(<App />); expect(screen.getByText(/EXAMZ.LK/)).toBeInTheDocument(); });
