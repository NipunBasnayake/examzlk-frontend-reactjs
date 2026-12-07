import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExaminationsPage } from './ExaminationsPage';

vi.mock('../app/auth', () => ({ useAuth: () => ({ workspaceContext: { permissions: ['examination.read', 'examination.manage'] } }) }));
vi.mock('../services/api/academic', () => ({ listSubjects: vi.fn().mockResolvedValue([]), listClasses: vi.fn().mockResolvedValue([]) }));
vi.mock('../services/api/examinations', () => ({ listExaminations: vi.fn().mockResolvedValue([]), createExamination: vi.fn(), createExaminationSession: vi.fn(), cancelExaminationSession: vi.fn(), archiveExamination: vi.fn() }));

describe('ExaminationsPage', () => {
  it('renders the empty state and opens the examination form', async () => {
    const user = userEvent.setup();
    render(<ExaminationsPage />);
    expect(await screen.findByText('No examinations yet')).toBeTruthy();
    await user.click(screen.getAllByRole('button', { name: /new examination/i })[0]);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByLabelText('Examination title')).toBeTruthy();
  });

  it('explains that a class and subject are required before creating', async () => {
    const user = userEvent.setup();
    render(<ExaminationsPage />);
    await waitFor(() => expect(screen.getByText('No examinations yet')).toBeTruthy());
    await user.click(screen.getAllByRole('button', { name: /new examination/i })[0]);
    await user.type(screen.getByLabelText('Examination title'), 'Term Test');
    await user.click(screen.getByRole('button', { name: 'Create examination' }));
    expect(screen.getByRole('alert').textContent).toContain('Choose at least one subject and one class');
  });
});
