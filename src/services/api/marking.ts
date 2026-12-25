import { apiRequest } from './client';

export type MarkingQueueItem = {
  id: string;
  submittedAt: string | null;
  student: { id: string; studentNumber: string; name: string };
  examination: string;
  subject: string;
  paper: string;
  questionCount: number;
  markedCount: number;
  status: 'PENDING_MARKING' | 'READY' | 'PUBLISHED';
  awardedMarks: number | null;
  totalMarks: number;
};
export type QuestionMark = { id: string; awardedMarks: number; feedback: string | null; autoMarked: boolean; markerUserId: string | null; markedAt: string };
export type MarkingAttempt = {
  id: string;
  submittedAt: string | null;
  student: { studentNumber: string; name: string };
  examination: string;
  subject: string;
  result: { id: string; totalMarks: number; awardedMarks: number; percentage: number; status: 'PENDING_MARKING' | 'READY' | 'PUBLISHED' } | null;
  questions: Array<{ questionId: string; marks: number; sectionTitle: string | null; question: unknown; answer: unknown; mark: QuestionMark | null }>;
};
export type PublishedResult = {
  id: string;
  totalMarks: number;
  awardedMarks: number;
  percentage: number;
  publishedAt: string | null;
  attempt: {
    studentProfile?: { studentNumber: string };
    paper: { title: string };
    examinationSession: { examinationSubject: { examination: { title: string }; subject: { name: string } } };
  };
};
export const getMarkingQueue = () => apiRequest<MarkingQueueItem[]>('/marking/queue');
export const getMarkingAttempt = (id: string) => apiRequest<MarkingAttempt>(`/marking/attempts/${id}`);
export const autoGradeAttempt = (id: string) => apiRequest<MarkingAttempt['result']>(`/marking/attempts/${id}/auto-grade`, { method: 'POST' });
export const saveQuestionMark = (attemptId: string, questionId: string, awardedMarks: number, feedback: string) =>
  apiRequest<MarkingAttempt['result']>(`/marking/attempts/${attemptId}/questions/${questionId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ awardedMarks, feedback }) });
export const publishAttemptResult = (id: string) => apiRequest<MarkingAttempt['result']>(`/marking/attempts/${id}/publish`, { method: 'POST' });
export const getPublishedResults = () => apiRequest<PublishedResult[]>('/results');
export const getMyPublishedResults = () => apiRequest<PublishedResult[]>('/results/me');
