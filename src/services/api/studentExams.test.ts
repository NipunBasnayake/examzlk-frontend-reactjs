import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from './client';
import { getStudentExamDashboard, saveStudentExamAnswer, startStudentExam, submitStudentExam } from './studentExams';
vi.mock('./client', () => ({ apiRequest: vi.fn() }));
describe('student examination API', () => {
  beforeEach(() => vi.clearAllMocks());
  it('loads the authenticated student dashboard', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ items: [], activeAttempts: [] });
    await getStudentExamDashboard();
    expect(apiRequest).toHaveBeenCalledWith('/student-exams');
  });
  it('starts a session through the student endpoint', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ id: 'attempt' });
    await startStudentExam('session');
    expect(apiRequest).toHaveBeenCalledWith('/student-exams/sessions/session/start', { method: 'POST' });
  });
  it('sends answer objects through the autosave endpoint', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ saved: true });
    await saveStudentExamAnswer('attempt', 'question', { selectedOptionKeys: ['B'] });
    expect(apiRequest).toHaveBeenCalledWith('/student-exams/attempts/attempt/answers/question', expect.objectContaining({ method: 'PUT', body: JSON.stringify({ answer: { selectedOptionKeys: ['B'] } }) }));
  });
  it('submits an attempt using the finalization endpoint', async () => {
    vi.mocked(apiRequest).mockResolvedValue({ id: 'attempt', status: 'SUBMITTED' });
    await submitStudentExam('attempt');
    expect(apiRequest).toHaveBeenCalledWith('/student-exams/attempts/attempt/submit', { method: 'POST' });
  });
});