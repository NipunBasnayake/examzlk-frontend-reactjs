import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Dashboard, WorkspaceLayout } from './App';
import { expect, test } from 'vitest';
test('renders the workspace dashboard', () => { render(<MemoryRouter><Dashboard /></MemoryRouter>); expect(screen.getByText('Good morning, Nipun')).toBeInTheDocument(); expect(screen.getByText('Total students')).toBeInTheDocument(); });
test('supports workspace navigation and the mobile drawer controls', async () => { const user = userEvent.setup(); const { container } = render(<MemoryRouter initialEntries={['/dashboard']}><WorkspaceLayout /></MemoryRouter>); expect(screen.getByRole('link', { name:'Dashboard' })).toHaveClass('active'); await user.click(screen.getByRole('button', { name:'Open navigation' })); expect(container.querySelector('.sidebar-open')).toBeInTheDocument(); await user.click(container.querySelector('.drawer-backdrop') as HTMLElement); expect(container.querySelector('.sidebar-open')).not.toBeInTheDocument(); });
