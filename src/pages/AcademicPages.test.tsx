import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ClassesPage, SubjectsPage } from './AcademicPages';

vi.mock('../app/auth',()=>({useAuth:()=>({workspaceContext:{permissions:['subject.read','subject.manage','class.read','class.manage']}})}));
vi.mock('../services/api/academic', () => ({
  listSubjects: vi.fn().mockResolvedValue([]),
  createSubject: vi.fn().mockResolvedValue({ id: 'subject-1' }),
  updateSubject: vi.fn(),
  archiveSubject: vi.fn(),
  listClasses: vi.fn().mockResolvedValue([]),
  createClass: vi.fn().mockResolvedValue({ id: 'class-1' }),
  updateClass: vi.fn(),
  archiveClass: vi.fn(),
}));

describe('Academic management pages', () => {
  it('shows the subject empty state and opens the create form', async () => {
    render(<SubjectsPage />);
    expect(await screen.findByText('No subjects yet')).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: /add subject/i })[0]);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByLabelText('Subject code')).toBeTruthy();
  });

  it('shows an empty class directory when no classes exist', async () => {
    render(<ClassesPage />);
    expect(await screen.findByText('No classes yet')).toBeTruthy();
  });
});
