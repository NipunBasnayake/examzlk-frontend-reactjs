import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Breadcrumbs, Card, EmptyState, PageHeader } from '../components/ui';
import './ResultsPage.css';
import { getMyPublishedResults, getPublishedResults, type PublishedResult } from '../services/api/marking';

export function ResultsPage({ mine = false }: { mine?: boolean }) {
  const [results, setResults] = useState<PublishedResult[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    (mine ? getMyPublishedResults() : getPublishedResults()).then(setResults)
      .catch(() => toast.error('Published results could not be loaded.'))
      .finally(() => setLoading(false));
  }, [mine]);
  return <div className="results-page">
    <Breadcrumbs items={[{ label: mine ? 'Student portal' : 'Workspace' }, { label: 'Results' }]} />
    <PageHeader eyebrow="EXAMINATION RESULTS" title={mine ? 'My results' : 'Published results'} description={mine ? 'Review your examination performance and published marks.' : 'Review verified examination results released to students.'} />
    {loading ? <Card><p>Loading published results…</p></Card> : results.length === 0 ? <Card><EmptyState title="No published results yet" description="Results will appear here after examiners complete marking and publish the final scores." /></Card> : <div className="results-grid">{results.map(result => {
      const session = result.attempt.examinationSession.examinationSubject;
      return <Card key={result.id} className="result-card">
        <div className="result-card-heading"><div><span>{session.examination.title}</span><h2>{session.subject.name}</h2><p>{result.attempt.paper.title}</p></div><span className="result-published">PUBLISHED</span></div>
        {!mine && result.attempt.studentProfile && <p className="result-student">Student no. {result.attempt.studentProfile.studentNumber}</p>}
        <div className="result-score"><strong>{result.awardedMarks}</strong><span>/ {result.totalMarks} marks</span><b>{result.percentage.toFixed(1)}%</b></div>
        <div className="result-progress" role="img" aria-label={`${result.percentage.toFixed(1)} percent`}><span style={{ width: `${Math.min(100, Math.max(0, result.percentage))}%` }} /></div>
        <p className="result-date">Published {result.publishedAt ? new Date(result.publishedAt).toLocaleDateString() : 'recently'}</p>
      </Card>;
    })}</div>}
  </div>;
}
