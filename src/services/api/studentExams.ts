import { apiRequest } from './client';

export type StudentExamCard = {
  id: string; startsAt: string; endsAt: string; venue: string | null; instructions: string | null;
  subject: { id: string; code: string; name: string };
  examination: { id: string; title: string; academicYear: number };
  paper: { id: string; title: string; durationMinutes: number; questionCount: number } | null;
  canStart: boolean;
};
export type StudentExamAnswer = { questionId: string; answer: Record<string, unknown>; savedAt: string };
export type StudentExamQuestion = { id: string; marks: number; sectionTitle: string | null; question: { code?: string; type?: string; stem?: unknown; options?: { optionKey: string; content: unknown; displayOrder: number }[] } };
export type StudentExamAttempt = {
  id: string; status: 'IN_PROGRESS' | 'SUBMITTED' | 'EXPIRED'; startedAt: string; expiresAt: string; submittedAt: string | null; serverTime: string;
  paper: { id: string; title: string; instructions: string | null; durationMinutes: number };
  questions: StudentExamQuestion[]; answers: StudentExamAnswer[];
};
export type StudentExamDashboard = { items: StudentExamCard[]; activeAttempts: { id: string; examinationSessionId: string; expiresAt: string; startedAt: string }[] };
const json = (body: unknown) => ({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
export const getStudentExamDashboard = () => apiRequest<StudentExamDashboard>('/student-exams');
export const startStudentExam = (sessionId: string) => apiRequest<StudentExamAttempt>(`/student-exams/sessions/${sessionId}/start`, { method: 'POST' });
export const getStudentExamAttempt = (attemptId: string) => apiRequest<StudentExamAttempt>(`/student-exams/attempts/${attemptId}`);
export const saveStudentExamAnswer = (attemptId: string, questionId: string, answer: Record<string, unknown>) => apiRequest<{ saved: boolean; questionId: string; savedAt: string; serverTime: string }>(`/student-exams/attempts/${attemptId}/answers/${questionId}`, { method: 'PUT', ...json({ answer }) });
export const submitStudentExam = (attemptId: string) => apiRequest<{ id: string; status: 'SUBMITTED'; submittedAt: string }>(`/student-exams/attempts/${attemptId}/submit`, { method: 'POST' });
