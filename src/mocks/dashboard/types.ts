export type DashboardStat = { label:string; value:string; supporting:string; trend?:'up'|'down'; icon:string; tone:string };
export type ExaminationStatus = 'Scheduled'|'Draft'|'Published'|'Completed';
export type UpcomingExamination = { id:string; name:string; subject:string; className:string; date:string; time:string; candidates:number; status:ExaminationStatus };
export type PendingMarkingItem = { id:string; examination:string; subject:string; marker:string; scripts:number; dueDate:string; status:'Assigned'|'Due soon'|'Not assigned' };
export type RecentActivity = { id:string; actor:string; activity:string; relatedItem:string; time:string; icon:string; tone:string };
export type ParticipationPoint = { label:string; attended:number; absent:number };
