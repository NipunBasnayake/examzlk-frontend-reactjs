import { apiRequest } from './client';

export type PaperStatus = 'DRAFT'|'READY'|'ARCHIVED';
export type PaperQuestionSnapshot = { code:string; type:string; difficulty:string; stem:Record<string,unknown>; options:{optionKey:string;content:Record<string,unknown>;displayOrder:number}[] };
export type PaperQuestion = { id:string; questionId:string; displayOrder:number; marks:number; sectionTitle:string|null; sourceQuestionVersion:number; questionSnapshot:PaperQuestionSnapshot };
export type Paper = {
  id:string; subjectId:string; title:string; academicYear:number; instructions:string|null;
  durationMinutes:number; status:PaperStatus; publishedAt:string|null; createdAt:string; updatedAt:string;
  subject:{id:string;code:string;name:string}; questions:PaperQuestion[]; questionCount:number; totalMarks:number;
};
export type PaperInput = { subjectId:string; title:string; academicYear:number; durationMinutes:number; instructions?:string };
const body=(value:unknown)=>({headers:{'Content-Type':'application/json'},body:JSON.stringify(value)});
const query=(value:string)=>value?'?q='+encodeURIComponent(value):'';
export const listPapers=(q='')=>apiRequest<{items:Paper[];page:number;limit:number;total:number;totalPages:number}>('/papers'+query(q));
export const getPaper=(id:string)=>apiRequest<Paper>('/papers/'+id);
export const createPaper=(input:PaperInput)=>apiRequest<Paper>('/papers',{method:'POST',...body(input)});
export const updatePaper=(id:string,input:Partial<PaperInput>)=>apiRequest<Paper>('/papers/'+id,{method:'PATCH',...body(input)});
export const addPaperQuestions=(id:string,questions:{questionId:string;marks:number;sectionTitle?:string}[])=>apiRequest<Paper>('/papers/'+id+'/questions',{method:'POST',...body({questions})});
export const updatePaperQuestion=(id:string,itemId:string,input:{marks?:number;sectionTitle?:string|null})=>apiRequest<Paper>('/papers/'+id+'/questions/'+itemId,{method:'PATCH',...body(input)});
export const reorderPaperQuestions=(id:string,items:{id:string;displayOrder:number}[])=>apiRequest<Paper>('/papers/'+id+'/questions/order',{method:'PUT',...body({items})});
export const removePaperQuestion=(id:string,itemId:string)=>apiRequest<Paper>('/papers/'+id+'/questions/'+itemId,{method:'DELETE'});
export const validatePaper=(id:string)=>apiRequest<{valid:boolean;issues:string[];questionCount:number;totalMarks:number;durationMinutes:number}>('/papers/'+id+'/validate',{method:'POST'});
export const publishPaper=(id:string)=>apiRequest<Paper>('/papers/'+id+'/publish',{method:'POST'});
export const duplicatePaper=(id:string)=>apiRequest<Paper>('/papers/'+id+'/duplicate',{method:'POST'});
export const archivePaper=(id:string)=>apiRequest<Paper>('/papers/'+id,{method:'DELETE'});


export const listReadyPapers = async (subjectId: string, academicYear: number) => {
  const result = await apiRequest<{ items: Paper[] }>(`/papers?status=READY&subjectId=${encodeURIComponent(subjectId)}&limit=100`);
  return result.items.filter(paper => paper.academicYear === academicYear && paper.status === 'READY');
};
