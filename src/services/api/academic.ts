import { apiRequest } from './client';

export type AcademicSubject = { id: string; code: string; name: string; description: string | null; status: 'ACTIVE' | 'ARCHIVED'; createdAt: string; updatedAt: string };
export type AcademicClassSubject = { subject: Pick<AcademicSubject, 'id' | 'code' | 'name'> };
export type AcademicClass = { id: string; code: string; name: string; gradeLevel: number | null; academicYear: number | null; description: string | null; status: 'ACTIVE' | 'ARCHIVED'; subjects: AcademicClassSubject[] };
export type SubjectInput = { code: string; name: string; description?: string };
export type ClassInput = { code: string; name: string; gradeLevel?: number; academicYear?: number; description?: string; subjectIds?: string[] };
export const listSubjects = (query = '') => apiRequest<AcademicSubject[]>(`/subjects${query ? `?q=${encodeURIComponent(query)}` : ''}`);
export const createSubject = (input: SubjectInput) => apiRequest<AcademicSubject>('/subjects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
export const updateSubject = (id: string, input: Partial<Omit<SubjectInput, 'code'>>) => apiRequest<AcademicSubject>(`/subjects/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
export const archiveSubject = (id: string) => apiRequest<AcademicSubject>(`/subjects/${id}`, { method: 'DELETE' });
export const listClasses = (query = '') => apiRequest<AcademicClass[]>(`/classes${query ? `?q=${encodeURIComponent(query)}` : ''}`);
export const createClass = (input: ClassInput) => apiRequest<AcademicClass>('/classes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
export const updateClass = (id: string, input: Partial<Omit<ClassInput, 'code'>>) => apiRequest<AcademicClass>(`/classes/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
export const archiveClass = (id: string) => apiRequest<AcademicClass>(`/classes/${id}`, { method: 'DELETE' });
