import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StudentExamsPage } from './StudentExamsPage';
import * as api from '../services/api/studentExams';

vi.mock('../services/api/studentExams', () => ({
  getStudentExamDashboard: vi.fn(), getStudentExamAttempt: vi.fn(), startStudentExam: vi.fn(),
  saveStudentExamAnswer: vi.fn(), submitStudentExam: vi.fn(),
}));
const dashboard = { items: [{
  id: 'session-1', startsAt: new Date(Date.now() - 60_000).toISOString(), endsAt: new Date(Date.now() + 3_600_000).toISOString(),
  venue: null, instructions: 'Answer all questions.', subject: { id: 's1', code: 'MATH', name: 'Mathematics' },
  examination: { id: 'e1', title: 'First Term Test', academicYear: 2026 },
  paper: { id: 'p1', title: 'Mathematics Paper', durationMinutes: 60, questionCount: 1 }, canStart: true,
}], activeAttempts: [] };

describe('StudentExamsPage', () => {
  it('shows eligible scheduled examinations and starts an attempt', async () => {
    vi.mocked(api.getStudentExamDashboard).mockResolvedValue(dashboard);
    vi.mocked(api.startStudentExam).mockResolvedValue({ id: 'attempt-1' } as never);
    vi.mocked(api.getStudentExamAttempt).mockResolvedValue({
      id: 'attempt-1', status: 'IN_PROGRESS', startedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 60_000).toISOString(),
      submittedAt: null, serverTime: new Date().toISOString(), paper: { id: 'p1', title: 'Mathematics Paper', instructions: null, durationMinutes: 60 },
      questions: [{ id: 'pq1', marks: 2, sectionTitle: null, question: { type: 'SHORT_ANSWER', stem: { text: 'What is 2 + 2?' }, options: [] } }], answers: [],
    } as never);
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={['/student-exams']}><Routes><Route path="/student-exams" element={<StudentExamsPage/>}/><Route path="/student-exams/:attemptId" element={<StudentExamsPage/>}/></Routes></MemoryRouter>);
    expect(await screen.findByText('First Term Test')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Start examination' }));
    await waitFor(() => expect(screen.getByText('What is 2 + 2?')).toBeTruthy());
    expect(api.startStudentExam).toHaveBeenCalledWith('session-1');
  });

  it('shows an empty state when no sessions are assigned', async () => {
    vi.mocked(api.getStudentExamDashboard).mockResolvedValue({ items: [], activeAttempts: [] });
    render(<MemoryRouter initialEntries={['/student-exams']}><Routes><Route path="/student-exams" element={<StudentExamsPage/>}/></Routes></MemoryRouter>);
    expect(await screen.findByText('No examinations available')).toBeTruthy();
  });
});