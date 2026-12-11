import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../app/auth';
import { Badge, Card, EmptyState, PageHeader, Textarea } from '../components/ui';
import { Button } from '../components/ui/button';
import { listReviewQueue, reviewQuestion, type Question } from '../services/api/questionBank';
import './QuestionBank.styles.css';

export function QuestionReviewPage(){
 const {workspaceContext}=useAuth();const canReview=workspaceContext?.permissions.includes('question.review')??false;
 const [items,setItems]=useState<Question[]>([]);const [comments,setComments]=useState<Record<string,string>>({});const [loading,setLoading]=useState(true);const [busy,setBusy]=useState('');const [error,setError]=useState('');
 const refresh=useCallback(async()=>{setLoading(true);setError('');try{const result=await listReviewQueue({page:1,limit:100});setItems(result.items);}catch{setError('The review queue could not be loaded.');}finally{setLoading(false);}},[]);
 useEffect(()=>{void refresh();},[refresh]);
 const decide=async(item:Question,decision:'APPROVED'|'REJECTED')=>{setBusy(item.id);try{await reviewQuestion(item.id,decision,comments[item.id]);toast.success(decision==='APPROVED'?'Question approved':'Question rejected');await refresh();}catch{toast.error('Review decision could not be saved.');}finally{setBusy('');}};
 if(!canReview)return <Card className="qb-card"><EmptyState title="Review permission required" description="Ask your workspace administrator to grant question.review access."/></Card>;
 return <><PageHeader eyebrow="QUESTION BANK" title="Question review" description="Review submitted questions before they become approved reusable content."/><Card className="qb-card"><div className="qb-review-heading"><div><h2>Pending review</h2><p>{items.length} question{items.length===1?'':'s'} awaiting a decision</p></div><Button variant="secondary" onClick={()=>void refresh()}>Refresh</Button></div>{error&&<p className="qb-error" role="alert">{error}</p>}{loading?<div className="qb-loading">Loading review queue…</div>:items.length===0?<EmptyState title="Review queue is clear" description="New questions submitted for review will appear here."/>:<div className="qb-list">{items.map(item=><article className="qb-review-item" key={item.id}><div className="qb-item-title"><strong>{item.code}</strong><Badge tone="amber">Pending review</Badge></div><p>{typeof item.stem.text==='string'?item.stem.text:'Structured question content'}</p><div className="qb-meta"><span>{item.subject.name}</span><span>{item.type.replaceAll('_',' ')}</span><span>{item.difficulty}</span></div><Textarea rows={2} value={comments[item.id]??''} onChange={e=>setComments(current=>({...current,[item.id]:e.target.value}))} placeholder="Reviewer comments (optional)"/><div className="qb-dialog-actions"><Button size="sm" variant="destructive" loading={busy===item.id} onClick={()=>void decide(item,'REJECTED')}>Reject</Button><Button size="compact" loading={busy===item.id} onClick={()=>void decide(item,'APPROVED')}>Approve</Button></div></article>)}</div>}</Card></>;
}
