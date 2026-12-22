import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Breadcrumbs, Button, Card, EmptyState, Icon, PageHeader } from '../components/ui';
import { getStudentExamAttempt, getStudentExamDashboard, saveStudentExamAnswer, startStudentExam, submitStudentExam, type StudentExamAttempt, type StudentExamCard } from '../services/api/studentExams';
import './StudentExamsPage.css';

type SaveState = 'saving' | 'saved' | 'error';
const displayContent = (value: unknown): string => {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (value && typeof value === 'object') {
    const item = value as Record<string, unknown>;
    if (typeof item.text === 'string') return item.text;
    if (typeof item.value === 'string') return item.value;
    return Object.values(item).map(displayContent).filter(Boolean).join(' ');
  }
  return '';
};
const formatTime = (seconds: number) => {
  const safe = Math.max(0, seconds);
  return `${String(Math.floor(safe / 3600)).padStart(2, '0')}:${String(Math.floor((safe % 3600) / 60)).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
};
const localDate = (value: string) => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

export function StudentExamsPage() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState<StudentExamCard[]>([]);
  const [activeAttempts, setActiveAttempts] = useState<{ id: string; examinationSessionId: string; expiresAt: string }[]>([]);
  const [attempt, setAttempt] = useState<StudentExamAttempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, Record<string, unknown>>>({});
  const [saveStates, setSaveStates] = useState<Record<string, SaveState>>({});
  const [activeQuestion, setActiveQuestion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [starting, setStarting] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const pendingAnswers = useRef<Record<string, Record<string, unknown>>>({});
  const inFlightSaves = useRef<Record<string, Promise<void>>>({});
  const [serverOffset, setServerOffset] = useState(0);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => () => {
    Object.values(saveTimers.current).forEach(timer => window.clearTimeout(timer));
    saveTimers.current = {};
    pendingAnswers.current = {};
  }, []);
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { const data = await getStudentExamDashboard(); setItems(data.items); setActiveAttempts(data.activeAttempts); }
    catch { setError('Your examination list could not be loaded. Check your student workspace access.'); }
    finally { setLoading(false); }
  }, []);
  const loadAttempt = useCallback(async (id: string) => {
    setLoading(true); setError('');
    try {
      const data = await getStudentExamAttempt(id);
      setAttempt(data);
      setAnswers(Object.fromEntries(data.answers.map(item => [item.questionId, item.answer])));
      setServerOffset(new Date(data.serverTime).getTime() - Date.now());
      setActiveQuestion(0);
    } catch { setError('This attempt could not be opened. It may have expired or belong to another student.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (attemptId) void loadAttempt(attemptId); else { setAttempt(null); void refresh(); } }, [attemptId, loadAttempt, refresh]);
  useEffect(() => {
    if (!attempt || attempt.status !== 'IN_PROGRESS') return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((new Date(attempt.expiresAt).getTime() - (Date.now() + serverOffset)) / 1000)));
    tick(); const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [attempt, serverOffset]);
  useEffect(() => {
    if (remaining === 0 && attempt?.status === 'IN_PROGRESS' && new Date(attempt.expiresAt).getTime() <= Date.now() + serverOffset) {
      toast.info('Time is up. Your attempt has been finalized by the server.');
      void loadAttempt(attempt.id);
    }
  }, [remaining, attempt, loadAttempt, serverOffset]);
  const answeredCount = useMemo(() => Object.keys(answers).filter(id => {
    const answer = answers[id];
    return Object.values(answer).some(value => Array.isArray(value) ? value.length > 0 : String(value ?? '').trim().length > 0);
  }).length, [answers]);
  const start = async (sessionId: string) => {
    setStarting(sessionId); setError('');
    try { const data = await startStudentExam(sessionId); navigate(`/student-exams/${data.id}`); }
    catch { setError('This session is not ready to start. Check the scheduled time and published paper.'); }
    finally { setStarting(null); }
  };
  const updateAnswer = (questionId: string, answer: Record<string, unknown>) => {
    setAnswers(current => ({ ...current, [questionId]: answer }));
    setSaveStates(current => ({ ...current, [questionId]: 'saving' }));
    pendingAnswers.current[questionId] = answer;
    if (saveTimers.current[questionId]) window.clearTimeout(saveTimers.current[questionId]);
    saveTimers.current[questionId] = window.setTimeout(() => {
      const save = saveStudentExamAnswer(attempt!.id, questionId, answer)
        .then(() => {
          if (pendingAnswers.current[questionId] === answer) delete pendingAnswers.current[questionId];
          setSaveStates(current => ({ ...current, [questionId]: 'saved' }));
        })
        .catch(error => {
          setSaveStates(current => ({ ...current, [questionId]: 'error' }));
          throw error;
        })
        .finally(() => {
          if (inFlightSaves.current[questionId] === save) delete inFlightSaves.current[questionId];
        });
      inFlightSaves.current[questionId] = save;
      void save.catch(() => undefined);
      delete saveTimers.current[questionId];
    }, 450);
  };
  const submit = async () => {
    if (!attempt || !window.confirm('Submit your examination now? You will not be able to change your answers.')) return;
    setSubmitting(true);
    try {
      Object.values(saveTimers.current).forEach(timer => window.clearTimeout(timer));
      saveTimers.current = {};
      await Promise.all(Object.values(inFlightSaves.current));
      const pending = Object.entries(pendingAnswers.current);
      await Promise.all(pending.map(([questionId, answer]) => saveStudentExamAnswer(attempt.id, questionId, answer)));
      pendingAnswers.current = {};
      await submitStudentExam(attempt.id); toast.success('Examination submitted successfully'); await loadAttempt(attempt.id); }
    catch { setError('Submission could not be confirmed. Please retry; your saved answers remain available.'); }
    finally { setSubmitting(false); }
  };
  if (loading) return <div className="student-exams-loading">Loading examination portal…</div>;
  if (attempt) {
    const question = attempt.questions[activeQuestion];
    const currentAnswer = answers[question?.id] ?? {};
    if (!question) return <div className="student-exams-loading">This paper contains no available questions.</div>;
    const questionType = question.question.type ?? 'SHORT_ANSWER';
    const options = question.question.options ?? [];
    const multiple = questionType === 'MCQ_MULTIPLE';
    const selected = Array.isArray(currentAnswer.selectedOptionKeys) ? currentAnswer.selectedOptionKeys as string[] : [];
    const readOnly = attempt.status !== 'IN_PROGRESS';
    return <div className="student-exams-page">
      <Breadcrumbs items={[{ label: 'Student portal' }, { label: attempt.paper.title }]}/>
      <PageHeader eyebrow="ONLINE EXAMINATION" title={attempt.paper.title} description={attempt.paper.instructions ?? 'Read each question carefully. Your answers are saved automatically.'} actions={<span className={remaining < 300 ? 'exam-clock exam-clock-warning' : 'exam-clock'}><Icon name="clock"/> {attempt.status === 'IN_PROGRESS' ? formatTime(remaining) : attempt.status}</span>}/>
      {error && <p className="student-exams-error" role="alert">{error}</p>}
      {attempt.status !== 'IN_PROGRESS' && <Card className="exam-result-banner"><strong>{attempt.status === 'SUBMITTED' ? 'Your examination has been submitted' : 'This examination attempt has expired'}</strong><p>{attempt.submittedAt ? `Submitted ${localDate(attempt.submittedAt)}` : 'Your saved answers are retained.'}</p><Button onClick={() => navigate('/student-exams')}>Back to examinations</Button></Card>}
      <div className="exam-workspace">
        <Card className="exam-question-card">
          <div className="exam-question-top"><span>Question {activeQuestion + 1} of {attempt.questions.length}</span><span>{question.marks} marks</span></div>
          {question.sectionTitle && <p className="exam-section-label">{question.sectionTitle}</p>}
          <h2>{displayContent(question.question.stem) || 'Question content unavailable'}</h2>
          {options.length > 0 ? <div className="exam-options">{options.map(option => {
            const checked = selected.includes(option.optionKey);
            return <label className={checked ? 'exam-option selected' : 'exam-option'} key={option.optionKey}>
              <input type={multiple ? 'checkbox' : 'radio'} name={question.id} checked={checked} disabled={readOnly || submitting} onChange={() => {
                const next = multiple ? (checked ? selected.filter(key => key !== option.optionKey) : [...selected, option.optionKey]) : [option.optionKey];
                updateAnswer(question.id, { selectedOptionKeys: next });
              }}/>
              <span className="exam-option-key">{option.optionKey}</span><span>{displayContent(option.content)}</span>
            </label>;
          })}</div> : <label className="exam-answer-field"><span>Your answer</span><textarea rows={7} disabled={readOnly || submitting} value={String(currentAnswer.text ?? '')} onChange={event => updateAnswer(question.id, { text: event.target.value })} placeholder="Type your answer here…"/></label>}
          <div className="exam-question-actions"><Button variant="secondary" disabled={activeQuestion === 0} onClick={() => setActiveQuestion(value => Math.max(0, value - 1))}>Previous</Button><span>{saveStates[question.id] === 'saving' ? 'Saving…' : saveStates[question?.id ?? ''] === 'error' ? 'Save failed — edit to retry' : saveStates[question?.id ?? ''] === 'saved' ? 'All changes saved' : ''}</span><Button disabled={activeQuestion >= attempt.questions.length - 1} onClick={() => setActiveQuestion(value => Math.min(attempt.questions.length - 1, value + 1))}>Next question</Button></div>
        </Card>
        <Card className="exam-navigation-card"><h3>Question navigation</h3><p>{answeredCount} of {attempt.questions.length} answered</p><div className="exam-question-grid">{attempt.questions.map((item, index) => <button type="button" key={item.id} className={`exam-question-number ${index === activeQuestion ? 'current' : ''} ${answers[item.id] ? 'answered' : ''}`} onClick={() => setActiveQuestion(index)}>{index + 1}</button>)}</div>{!readOnly && <Button className="w-full" onClick={() => void submit()} loading={submitting}>Submit examination</Button>}</Card>
      </div>
    </div>;
  }
  return <div className="student-exams-page">
    <Breadcrumbs items={[{ label: 'Student portal' }, { label: 'Examinations' }]}/>
    <PageHeader eyebrow="STUDENT PORTAL" title="My examinations" description="View your scheduled examinations, continue an attempt, and review your exam instructions."/>
    {error && <p className="student-exams-error" role="alert">{error}</p>}
    {activeAttempts.length > 0 && <section className="student-exam-section"><h2>Continue your examination</h2><div className="student-exam-grid">{activeAttempts.map(item => <Card key={item.id} className="student-exam-card"><span className="student-exam-status">IN PROGRESS</span><h3>Interrupted examination</h3><p>Your saved answers are ready to be restored.</p><Button onClick={() => navigate(`/student-exams/${item.id}`)}>Continue attempt</Button></Card>)}</div></section>}
    <section className="student-exam-section"><h2>Available and upcoming</h2>{items.length === 0 ? <EmptyState title="No examinations available" description="Your scheduled examinations will appear here when your class has an assigned session and published paper."/> : <div className="student-exam-grid">{items.map(item => <Card key={item.id} className="student-exam-card"><div className="student-exam-card-top"><span>{item.subject.name}</span><span className={item.canStart ? 'student-exam-status ready' : 'student-exam-status'}>{item.canStart ? 'READY TO START' : 'UPCOMING'}</span></div><h3>{item.examination.title}</h3><p>{item.examination.academicYear} · {item.subject.code}</p><div className="student-exam-meta"><span><Icon name="calendar"/> {localDate(item.startsAt)}</span><span><Icon name="clock"/> {item.paper?.durationMinutes ?? '—'} min</span><span><Icon name="file-text"/> {item.paper?.questionCount ?? 0} questions</span></div>{item.instructions && <p className="student-exam-instructions">{item.instructions}</p>}{!item.paper && <p className="student-exams-muted">The examination paper has not been published yet.</p>}<Button className="w-full" disabled={!item.canStart || !item.paper} loading={starting === item.id} onClick={() => void start(item.id)}>{item.canStart ? 'Start examination' : 'Not available yet'}</Button></Card>)}</div>}</section>
  </div>;
}
