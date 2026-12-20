import { apiRequest } from './client';

export type StudentEnrollmentStatus = 'ACTIVE' | 'COMPLETED' | 'WITHDRAWN';
export type StudentEnrollment = {
  id: string;
  classId: string;
  academicYear: number;
  status: StudentEnrollmentStatus;
  enrolledAt: string;
  completedAt: string | null;
  academicClass: { id: string; code: string; name: string; academicYear: number | null };
};
export type Student = {
  id: string;
  membershipId: string;
  studentNumber: string;
  dateOfBirth: string | null;
  gender: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  address: string | null;
  notes: string | null;
  status: 'ACTIVE' | 'ARCHIVED';
  membership: {
    id: string;
    status: string;
    joinedAt: string | null;
    user: { id: string; email: string | null; phone: string | null; profile: { displayName: string | null } | null };
  };
  enrollments: StudentEnrollment[];
};
export type StudentInput = {
  membershipId: string;
  studentNumber: string;
  dateOfBirth?: string;
  gender?: string;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
  notes?: string;
};
export type StudentUpdate = Partial<Omit<StudentInput, 'membershipId'>>;
export type StudentFilters = { q?: string; classId?: string; academicYear?: number; page?: number; limit?: number };
export type StudentPage = { items: Student[]; page: number; limit: number; total: number; totalPages: number };
const json = (value: unknown) => ({ headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
const params = (filters: StudentFilters) => {
  const search = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
  });
  return search.toString();
};
export const listStudents = (filters: StudentFilters = {}) => {
  const query = params(filters);
  return apiRequest<StudentPage>('/students' + (query ? '?' + query : ''));
};
export const getStudent = (id: string) => apiRequest<Student>('/students/' + id);
export const createStudent = (input: StudentInput) => apiRequest<Student>('/students', { method: 'POST', ...json(input) });
export const updateStudent = (id: string, input: StudentUpdate) => apiRequest<Student>('/students/' + id, { method: 'PATCH', ...json(input) });
export const archiveStudent = (id: string) => apiRequest<{ count: number }>('/students/' + id, { method: 'DELETE' });
export const enrollStudent = (id: string, input: { classId: string; academicYear: number }) =>
  apiRequest<StudentEnrollment>('/students/' + id + '/enrollments', { method: 'POST', ...json(input) });
export const updateStudentEnrollment = (id: string, enrollmentId: string, status: StudentEnrollmentStatus) =>
  apiRequest<StudentEnrollment>('/students/' + id + '/enrollments/' + enrollmentId, { method: 'PATCH', ...json({ status }) });
export const getClassRoster = (classId: string) =>
  apiRequest<{ academicClass: { id: string; code: string; name: string; academicYear: number | null }; items: Array<{ id: string; academicYear: number; status: StudentEnrollmentStatus; studentProfile: Student }>; total: number }>('/students/classes/' + classId + '/roster');

export type EligibleStudentMembership = {
  id: string;
  user: { id: string; email: string | null; phone: string | null; profile: { displayName: string | null } | null };
};
export const listEligibleStudentMemberships = (q = '', limit = 25) => {
  const search = new URLSearchParams();
  if (q.trim()) search.set('q', q.trim());
  search.set('limit', String(Math.min(50, Math.max(1, limit))));
  return apiRequest<EligibleStudentMembership[]>('/students/eligible-memberships?' + search.toString());
};
