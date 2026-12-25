import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Breadcrumbs, Button, Card, EmptyState, PageHeader } from '../components/ui';
import { useOptionalAuth } from '../app/auth';
import { autoGradeAttempt, getMarkingAttempt, getMarkingQueue, publishAttemptResult, saveQuestionMark, type MarkingAttempt, type MarkingQueueItem } from '../services/api/marking';
import './MarkingPage.css';

function readable(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(readable).filter(Boolean).join(', ');
  if (value && typeof value === 'object') {
    const item = value as Record<string, unknown>;
    for (const key of ['text', 'value', 'stem', 'content', 'label']) if (item[key] !== undefined) return readable(item[key]);
    return Object.values(item).map(readable).filter(Boolean).join(' ');
  }
  return 'No response';
}

export function MarkingPage() {
  const auth = useOptionalAuth();
  const canPublish = auth?.workspaceContext?.permissions.includes('results.publish') ?? false;
  const [queue, setQueue] = useState<MarkingQueueItem[]>([]);
  const [selected, setSelected] = useState<MarkingAttempt | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const refreshQueue = useCallback(async () => {
    setLoading(true);
    try { setQueue(await getMarkingQueue()); }
    catch { toast.error('Unable to load the marking queue. Check your marking permissions.'); }
    finally { setLoading(false); }
  }, []);
  const openAttempt = async (id: string) => {
    setBusy(true);
    try {
      const detail = await getMarkingAttempt(id);
      setSelected(detail);
      setMarks(Object.fromEntries(detail.questions.map(question => [question.questionId, String(question.mark?.awardedMarks ?? 0)])));
      setFeedback(Object.fromEntries(detail.questions.map(question => [question.questionId, question.mark?.feedback ?? ''])));
    } catch { toast.error('Unable to open this submitted script.'); }
    finally { setBusy(false); }
  };
  const refreshSelected = async () => {
    if (!selected) return;
    const detail = await getMarkingAttempt(selected.id);
    setSelected(detail);
    setMarks(Object.fromEntries(detail.questions.map(question => [question.questionId, String(question.mark?.awardedMarks ?? 0)])));
    setFeedback(Object.fromEntries(detail.questions.map(question => [question.questionId, question.mark?.feedback ?? ''])));
    await refreshQueue();
  };
  useEffect(() => { void refreshQueue(); }, [refreshQueue]);
  const runAutoGrade = async () => {
    if (!selected) return;
    setBusy(true);
    try { await autoGradeAttempt(selected.id); await refreshSelected(); toast.success('Objective questions graded.'); }
    catch { toast.error('Automatic marking could not be completed.'); }
    finally { setBusy(false); }
  };
  const saveMark = async (questionId: string, maximum: number) => {
    if (!selected) return;
    const value = Number(marks[questionId]);
    if (!Number.isFinite(value) || value < 0 || value > maximum) { toast.error(`Enter a mark between 0 and ${maximum}.`); return; }
    setBusy(true);
    try { await saveQuestionMark(selected.id, questionId, value, feedback[questionId] ?? ''); await refreshSelected(); toast.success('Mark saved.'); }
    catch { toast.error('Could not save this mark.'); }
    finally { setBusy(false); }
  };
  const publish = async () => {
    if (!selected) return;
    setBusy(true);
    try { await publishAttemptResult(selected.id); await refreshSelected(); toast.success('Result published to the student portal.'); }
    catch { toast.error('Result is not ready to publish. Check that every question is marked.'); }
    finally { setBusy(false); }
  };
  return <div className="marking-page">
    <Breadcrumbs items={[{ label: 'Workspace' }, { label: 'Evaluation' }, { label: 'Marking' }]} />
    <PageHeader eyebrow="EXAMINATION EVALUATION" title="Marking workspace" description="Review submitted scripts, automatically grade objective questions, and award marks for written responses." />
    <div className="marking-layout">
      <Card className="marking-queue">
        <div className="marking-section-heading"><div><h2>Submitted scripts</h2><p>{queue.length} awaiting or completed marking records</p></div><Button variant="secondary" size="compact" onClick={() => void refreshQueue()}>Refresh</Button></div>
        {loading ? <p className="marking-muted">Loading marking queue…</p> : queue.length === 0 ? <EmptyState title="No submitted scripts" description="Submitted examination attempts will appear here." /> : queue.map(item => <button type="button" key={item.id} className={selected?.id === item.id ? 'marking-queue-item active' : 'marking-queue-item'} onClick={() => void openAttempt(item.id)}>
          <span className="marking-queue-item-title">{item.student.name} <small>{item.student.studentNumber}</small></span>
          <span>{item.examination} · {item.subject}</span>
          <span>{item.paper}</span>
          <span className="marking-queue-progress">{item.markedCount}/{item.questionCount} questions marked · {item.status.replaceAll('_', ' ')}</span>
        </button>)}
      </Card>
      <div className="marking-detail">
        {!selected ? <Card><EmptyState title="Select a submitted script" description="Choose a student from the queue to review their answers and enter marks." /></Card> : <>
          <Card>
            <div className="marking-section-heading"><div><h2>{selected.student.name}</h2><p>{selected.student.studentNumber} · {selected.examination} · {selected.subject}</p></div><Button variant="secondary" disabled={busy} onClick={() => void runAutoGrade()}>Auto-grade objective</Button></div>
            <div className="marking-score-strip"><span>Current score <strong>{selected.result?.awardedMarks ?? 0} / {selected.result?.totalMarks ?? selected.questions.reduce((sum, q) => sum + q.marks, 0)}</strong></span><span>Status <strong>{selected.result?.status.replaceAll('_', ' ') ?? 'Not calculated'}</strong></span><span>Percentage <strong>{selected.result?.percentage ?? 0}%</strong></span></div>
          </Card>
          {selected.questions.map((question, index) => <Card key={question.questionId} className="marking-question">
            <div className="marking-question-heading"><strong>Question {index + 1}{question.sectionTitle ? ` · ${question.sectionTitle}` : ''}</strong><span>Maximum {question.marks} marks</span></div>
            <div className="marking-question-content"><strong>Question</strong><p>{readable(question.question)}</p></div>
            <div className="marking-question-content"><strong>Student response</strong><p>{readable(question.answer)}</p></div>
            <div className="marking-input-row"><label>Marks awarded<input type="number" min="0" max={question.marks} step="0.5" value={marks[question.questionId] ?? '0'} onChange={event => setMarks(current => ({ ...current, [question.questionId]: event.target.value }))} /></label><label className="marking-feedback">Feedback<textarea rows={2} value={feedback[question.questionId] ?? ''} onChange={event => setFeedback(current => ({ ...current, [question.questionId]: event.target.value }))} placeholder="Optional feedback for this answer" /></label><Button size="compact" disabled={busy || selected.result?.status === 'PUBLISHED'} onClick={() => void saveMark(question.questionId, question.marks)}>Save mark</Button></div>
            {question.mark && <p className="marking-saved-note">{question.mark.autoMarked ? 'Automatically marked' : 'Manually marked'} · {question.mark.awardedMarks} marks</p>}
          </Card>)}
          <Card className="marking-publish-row"><div><strong>Result publication</strong><p>{selected.result?.status === 'READY' ? 'All questions are marked. This result can be published.' : selected.result?.status === 'PUBLISHED' ? 'This result is already visible to the student.' : 'Complete all question marks before publishing.'}</p></div>{canPublish ? <Button disabled={busy || selected.result?.status !== 'READY'} onClick={() => void publish()}>{selected.result?.status === 'PUBLISHED' ? 'Published' : 'Publish result'}</Button> : <span className="marking-muted">A workspace administrator publishes verified results.</span>}</Card>
        </>}
      </div>
    </div>
  </div>;
}
