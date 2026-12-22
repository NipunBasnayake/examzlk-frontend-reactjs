import { apiRequest } from './client';
import type { AcademicClass, AcademicSubject } from './academic';

export type ExaminationType = 'TERM_TEST' | 'MONTHLY_TEST' | 'MODEL_PAPER' | 'MOCK_EXAM' | 'FINAL_EXAM' | 'OTHER';
export type ExaminationSession = { id:string; startsAt:string; endsAt:string; venue:string|null; instructions:string|null; status:'SCHEDULED'|'CANCELLED'|'COMPLETED' };
export type ExaminationSubject = { id:string; subjectId:string; maxMarks:number; passMarks:number; durationMinutes:number; displayOrder:number; subject:Pick<AcademicSubject,'id'|'code'|'name'>; sessions:ExaminationSession[] };
export type Examination = { id:string; title:string; type:ExaminationType; academicYear:number; term:string|null; description:string|null; status:'DRAFT'|'SCHEDULED'|'COMPLETED'|'ARCHIVED'; subjects:ExaminationSubject[]; classes:{id:string;academicClass:Pick<AcademicClass,'id'|'code'|'name'|'academicYear'>}[] };
export type ExaminationInput = { title:string; type:ExaminationType; academicYear:number; term?:string; description?:string; subjects:{subjectId:string;maxMarks:number;passMarks:number;durationMinutes:number}[]; classIds:string[] };
const json = (body:unknown) => ({ headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
export const listExaminations = (q='') => apiRequest<Examination[]>(`/examinations${q ? `?q=${encodeURIComponent(q)}` : ''}`);
export const createExamination = (input:ExaminationInput) => apiRequest<Examination>('/examinations',{method:'POST',...json(input)});
export const updateExamination = (id:string,input:Partial<Pick<ExaminationInput,'title'|'type'|'academicYear'|'term'|'description'>>) => apiRequest<Examination>(`/examinations/${id}`,{method:'PATCH',...json(input)});
export const configureExamination = (id:string,input:Pick<ExaminationInput,'subjects'|'classIds'>) => apiRequest<Examination>(`/examinations/${id}/configure`,{method:'PUT',...json(input)});
export const createExaminationSession = (id:string,input:{examinationSubjectId:string;paperId?:string;startsAt:string;endsAt:string;venue?:string;instructions?:string}) => apiRequest<ExaminationSession>(`/examinations/${id}/sessions`,{method:'POST',...json(input)});
export const cancelExaminationSession = (id:string,sessionId:string) => apiRequest<ExaminationSession>(`/examinations/${id}/sessions/${sessionId}`,{method:'DELETE'});
export const archiveExamination = (id:string) => apiRequest<Examination>(`/examinations/${id}`,{method:'DELETE'});
