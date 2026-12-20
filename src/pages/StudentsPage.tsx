import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../app/auth';
import { Badge, Card, EmptyState, PageHeader, SectionHeader } from '../components/ui';
import { Button } from '../components/ui/button';
import { listClasses, type AcademicClass } from '../services/api/academic';
import {
  archiveStudent, createStudent, enrollStudent, getClassRoster, listEligibleStudentMemberships, listStudents,
  type EligibleStudentMembership, type Student, type StudentFilters,
} from '../services/api/students';
import './StudentsPage.styles.css';

export function StudentsPage() {
  const { workspaceContext } = useAuth();
  const permissions = workspaceContext?.permissions ?? [];
  const canRead = permissions.includes('student.read');
  const canManage = permissions.includes('student.manage');
  const canEnroll = permissions.includes('enrollment.manage');
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [query, setQuery] = useState('');
  const [classId, setClassId] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [roster, setRoster] = useState<Awaited<ReturnType<typeof getClassRoster>> | null>(null);
  const [rosterLoading, setRosterLoading] = useState(false);
  const requestSequence = useRef(0);

  const refresh = useCallback(async () => {
    const requestId = ++requestSequence.current;
    setLoading(true);
    setError('');
    try {
      const filters: StudentFilters = { q: query.trim(), classId: classId || undefined, page, limit: 20 };
      const [result, availableClasses] = await Promise.all([listStudents(filters), listClasses()]);
      if (requestId !== requestSequence.current) return;
      setStudents(result.items);
      setTotal(result.total);
      setTotalPages(Math.max(1, result.totalPages));
      setClasses(availableClasses);
    } catch {
      if (requestId === requestSequence.current) setError('Student records could not be loaded. Check workspace permissions and API availability.');
    } finally {
      if (requestId === requestSequence.current) setLoading(false);
    }
  }, [query, classId, page]);

  useEffect(() => {
    if (!canRead) return;
    void refresh();
    return () => { requestSequence.current += 1; };
  }, [refresh, canRead]);

  const openRoster = async () => {
    if (!classId) return;
    setRosterLoading(true);
    try { setRoster(await getClassRoster(classId)); }
    catch { toast.error('Class roster could not be loaded.'); }
    finally { setRosterLoading(false); }
  };

  if (!canRead) {
    return <><PageHeader eyebrow="ACADEMIC MANAGEMENT" title="Students" description="Student records and class enrolments." /><Card className="students-card"><EmptyState title="Access required" description="Your workspace role does not include permission to view student records." /></Card></>;
  }

  return (
    <div className="students-page">
      <PageHeader eyebrow="ACADEMIC MANAGEMENT" title="Students" description="Manage student profiles, guardian contacts and class enrolments." actions={canManage ? <Button onClick={() => window.dispatchEvent(new Event('examz:student-create'))}>Add student</Button> : undefined} />
      <div className="students-stats">
        <Card><span>Registered students</span><strong>{total}</strong><small>Matching current filters</small></Card>
        <Card><span>Available classes</span><strong>{classes.length}</strong><small>Active workspace classes</small></Card>
        <Card><span>Current page</span><strong>{students.length}</strong><small>Student records displayed</small></Card>
      </div>
      <Card className="students-card">
        <SectionHeader title="Student directory" description="Search students and review their current class placements." />
        <div className="students-toolbar">
          <input aria-label="Search students" placeholder="Search name or student number" value={query} onChange={event => { setPage(1); setQuery(event.target.value); }} />
          <select aria-label="Filter by class" value={classId} onChange={event => { setPage(1); setClassId(event.target.value); }}>
            <option value="">All classes</option>
            {classes.map(item => <option key={item.id} value={item.id}>{item.name} ({item.code})</option>)}
          </select>
          {classId && <Button variant="outline" loading={rosterLoading} onClick={() => void openRoster()}>View roster</Button>}<Button variant="secondary" onClick={() => void refresh()}>Refresh</Button>
        </div>
        {error && <p className="students-error" role="alert">{error}</p>}
        {loading ? <div className="students-loading">Loading students…</div> : students.length === 0 ? (
          <EmptyState title="No student records found" description="Accepted student invitations can be registered here as student profiles." action={canManage ? <Button onClick={() => window.dispatchEvent(new Event('examz:student-create'))}>Add student</Button> : undefined} />
        ) : (
          <div className="students-table-wrap">
            <table className="students-table">
              <thead><tr><th>Student</th><th>Contact</th><th>Class enrolments</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>{students.map(student => (
                <tr key={student.id}>
                  <td><strong>{student.membership.user.profile?.displayName || 'Unnamed student'}</strong><small>{student.studentNumber}</small></td>
                  <td><span>{student.membership.user.email || '—'}</span><small>{student.membership.user.phone || 'No phone'}</small></td>
                  <td><div className="students-enrolments">{student.enrollments.filter(item => item.status === 'ACTIVE').map(item => <span key={item.id}>{item.academicClass.name} · {item.academicYear}</span>)}{student.enrollments.every(item => item.status !== 'ACTIVE') && <small>Not enrolled</small>}</div></td>
                  <td><Badge tone={student.status === 'ACTIVE' ? 'green' : 'gray'}>{student.status}</Badge></td>
                  <td><div className="students-actions">{canEnroll && <Button size="sm" variant="outline" onClick={() => window.dispatchEvent(new CustomEvent('examz:student-enroll', { detail: student }))}>Enrol</Button>}{canManage && <Button size="sm" variant="ghost" onClick={() => { if (window.confirm('Archive student ' + student.studentNumber + '?')) void archiveStudent(student.id).then(() => { toast.success('Student archived'); void refresh(); }).catch(() => toast.error('Student could not be archived.')); }}>Archive</Button>}</div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        <div className="students-pagination"><span>{total} students · Page {page} of {totalPages}</span><div><Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage(value => value - 1)}>Previous</Button><Button size="sm" variant="secondary" disabled={page >= totalPages} onClick={() => setPage(value => value + 1)}>Next</Button></div></div>
      </Card>
      {roster && <div className="students-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setRoster(null); }}><section className="students-dialog students-roster" role="dialog" aria-modal="true"><h2>{roster.academicClass.name} roster</h2><p>{roster.total} active student enrolments</p><div className="students-roster-list">{roster.items.map(item => <div key={item.id}><strong>{item.studentProfile.membership.user.profile?.displayName || item.studentProfile.studentNumber}</strong><span>{item.studentProfile.studentNumber} · {item.academicYear}</span></div>)}</div><div className="students-dialog-actions"><Button onClick={() => setRoster(null)}>Close</Button></div></section></div>}
      <StudentDialogs classes={classes} canManage={canManage} canEnroll={canEnroll} onSaved={refresh} />
    </div>
  );
}

function StudentDialogs({ classes, canManage, canEnroll, onSaved }: { classes: AcademicClass[]; canManage: boolean; canEnroll: boolean; onSaved: () => Promise<void> }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [enrolling, setEnrolling] = useState<Student | null>(null);
  const [saving, setSaving] = useState(false);
  const [membershipId, setMembershipId] = useState('');
  const [eligibleMembers, setEligibleMembers] = useState<EligibleStudentMembership[]>([]);
  const [membershipSearch, setMembershipSearch] = useState('');
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [membershipError, setMembershipError] = useState('');
  const [studentNumber, setStudentNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [classId, setClassId] = useState('');
  const [academicYear, setAcademicYear] = useState(String(new Date().getFullYear()));

  useEffect(() => {
    const openCreate = () => setCreateOpen(true);
    const openEnroll = (event: Event) => setEnrolling((event as CustomEvent<Student>).detail);
    window.addEventListener('examz:student-create', openCreate);
    window.addEventListener('examz:student-enroll', openEnroll);
    return () => {
      window.removeEventListener('examz:student-create', openCreate);
      window.removeEventListener('examz:student-enroll', openEnroll);
    };
  }, []);

  useEffect(() => {
    if (!createOpen) return;
    let active = true;
    setMembershipLoading(true);
    setMembershipError('');
    void listEligibleStudentMemberships(membershipSearch)
      .then(items => { if (active) setEligibleMembers(items); })
      .catch(() => { if (active) setMembershipError('Eligible student accounts could not be loaded.'); })
      .finally(() => { if (active) setMembershipLoading(false); });
    return () => { active = false; };
  }, [createOpen, membershipSearch]);

  const closeCreate = () => {
    setCreateOpen(false);
    setMembershipId('');
    setMembershipSearch('');
    setEligibleMembers([]);
    setMembershipError('');
  };

  const submitStudent = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await createStudent({ membershipId: membershipId.trim(), studentNumber: studentNumber.trim(), dateOfBirth: dateOfBirth || undefined, guardianName: guardianName.trim() || undefined, guardianPhone: guardianPhone.trim() || undefined });
      toast.success('Student profile created');
      closeCreate(); setStudentNumber(''); setDateOfBirth(''); setGuardianName(''); setGuardianPhone('');
      await onSaved();
    } catch { toast.error('Could not create student. Verify the accepted student membership ID and student number.'); }
    finally { setSaving(false); }
  };

  const submitEnrollment = async (event: FormEvent) => {
    event.preventDefault();
    if (!enrolling || !classId) return;
    setSaving(true);
    try {
      await enrollStudent(enrolling.id, { classId, academicYear: Number(academicYear) });
      toast.success('Student enrolled in class');
      setEnrolling(null); setClassId('');
      await onSaved();
    } catch { toast.error('Could not enrol student. Check the class and academic year.'); }
    finally { setSaving(false); }
  };

  return <>
    {canManage && createOpen && <div className="students-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) closeCreate(); }}><form className="students-dialog" role="dialog" aria-modal="true" onSubmit={submitStudent}><h2>Add student profile</h2><p>Register an existing active workspace membership assigned the STUDENT role.</p><label>Search student accounts<input aria-label="Search eligible student accounts" value={membershipSearch} onChange={event => setMembershipSearch(event.target.value)} placeholder="Search by name or email" /></label><label>Student account<select aria-label="Eligible student account" value={membershipId} onChange={event => setMembershipId(event.target.value)} required><option value="">Select an accepted student account</option>{eligibleMembers.map(member => <option key={member.id} value={member.id}>{member.user.profile?.displayName || member.user.email || member.user.id}{member.user.email ? ` · ${member.user.email}` : ""}</option>)}</select></label>{membershipLoading && <p className="students-field-hint" role="status">Loading eligible accounts…</p>}{membershipError && <p className="students-error" role="alert">{membershipError}</p>}{!membershipLoading && !membershipError && eligibleMembers.length === 0 && <p className="students-field-hint">No eligible accepted student accounts found.</p>}<label>Student number<input value={studentNumber} onChange={event => setStudentNumber(event.target.value)} required minLength={2} maxLength={40} placeholder="e.g. EXZ-2026-001" /></label><label>Date of birth<input type="date" value={dateOfBirth} onChange={event => setDateOfBirth(event.target.value)} /></label><label>Guardian name<input value={guardianName} onChange={event => setGuardianName(event.target.value)} maxLength={120} /></label><label>Guardian phone<input value={guardianPhone} onChange={event => setGuardianPhone(event.target.value)} maxLength={32} /></label><div className="students-dialog-actions"><Button type="button" variant="secondary" onClick={closeCreate}>Cancel</Button><Button type="submit" loading={saving}>Create profile</Button></div></form></div>}
    {canEnroll && enrolling && <div className="students-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setEnrolling(null); }}><form className="students-dialog" role="dialog" aria-modal="true" onSubmit={submitEnrollment}><h2>Enrol {enrolling.membership.user.profile?.displayName || enrolling.studentNumber}</h2><label>Class<select value={classId} onChange={event => { setClassId(event.target.value); const selected = classes.find(item => item.id === event.target.value); if (selected?.academicYear) setAcademicYear(String(selected.academicYear)); }} required><option value="">Select class</option>{classes.map(item => <option key={item.id} value={item.id}>{item.name} ({item.code})</option>)}</select></label><label>Academic year<input type="number" min="2000" max="2100" value={academicYear} onChange={event => setAcademicYear(event.target.value)} required /></label><div className="students-dialog-actions"><Button type="button" variant="secondary" onClick={() => setEnrolling(null)}>Cancel</Button><Button type="submit" loading={saving}>Enrol student</Button></div></form></div>}
  </>;
}
