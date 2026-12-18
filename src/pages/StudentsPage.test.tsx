import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StudentsPage } from './StudentsPage';

const api = vi.hoisted(() => ({
  listStudents: vi.fn(),
  listClasses: vi.fn(),
  archiveStudent: vi.fn(),
  createStudent: vi.fn(),
  enrollStudent: vi.fn(),
  getClassRoster: vi.fn(),
  listEligibleStudentMemberships: vi.fn(),
}));
const auth = vi.hoisted(() => ({ permissions: ['student.read', 'student.manage', 'enrollment.manage'] as string[] }));

vi.mock('../app/auth', () => ({
  useAuth: () => ({ workspaceContext: { permissions: auth.permissions } }),
}));
vi.mock('../services/api/academic', () => ({ listClasses: api.listClasses }));
vi.mock('../services/api/students', () => ({
  listStudents: api.listStudents,
  archiveStudent: api.archiveStudent,
  createStudent: api.createStudent,
  enrollStudent: api.enrollStudent,
  getClassRoster: api.getClassRoster,
  listEligibleStudentMemberships: api.listEligibleStudentMemberships,
}));

const student = {
  id: 'student-1',
  membershipId: 'membership-1',
  studentNumber: 'EXZ-2026-001',
  dateOfBirth: null,
  gender: null,
  guardianName: null,
  guardianPhone: null,
  address: null,
  notes: null,
  status: 'ACTIVE',
  membership: {
    id: 'membership-1',
    status: 'ACTIVE',
    joinedAt: null,
    user: { id: 'user-1', email: 'student@example.com', phone: null, profile: { displayName: 'A Student' } },
  },
  enrollments: [],
};

describe('StudentsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.permissions = ['student.read', 'student.manage', 'enrollment.manage'];
    api.listStudents.mockResolvedValue({ items: [student], page: 1, limit: 20, total: 1, totalPages: 1 });
    api.listClasses.mockResolvedValue([]);
  });

  it('renders tenant student records and directory metadata', async () => {
    render(<StudentsPage />);
    expect(await screen.findByText('A Student')).toBeInTheDocument();
    expect(screen.getByText('EXZ-2026-001')).toBeInTheDocument();
    expect(screen.getByText('student@example.com')).toBeInTheDocument();
    await waitFor(() => expect(api.listStudents).toHaveBeenCalledWith(expect.objectContaining({ page: 1, limit: 20 })));
  });

  it('shows an access message when the workspace role cannot read students', async () => {
    auth.permissions = [];
    render(<StudentsPage />);
    expect(screen.getByText('Access required')).toBeInTheDocument();
    expect(api.listStudents).not.toHaveBeenCalled();
  });
  it('loads eligible accepted accounts instead of asking staff to paste a membership UUID', async () => {
    api.listEligibleStudentMemberships.mockResolvedValue([{
      id: 'eligible-membership-1',
      user: { id: 'user-2', email: 'alex@example.com', phone: null, profile: { displayName: 'Alex Student' } },
    }]);
    render(<StudentsPage />);
    await screen.findByText('A Student');
    fireEvent.click(screen.getByRole('button', { name: 'Add student' }));

    const accountPicker = await screen.findByRole('combobox', { name: 'Eligible student account' });
    await waitFor(() => expect(api.listEligibleStudentMemberships).toHaveBeenCalledWith(''));
    expect(accountPicker).toHaveTextContent('Alex Student');
    expect(accountPicker).toHaveTextContent('alex@example.com');
  });

  it('submits the selected membership ID when creating a student profile', async () => {
    api.listEligibleStudentMemberships.mockResolvedValue([{
      id: 'eligible-membership-1',
      user: { id: 'user-2', email: 'alex@example.com', phone: null, profile: { displayName: 'Alex Student' } },
    }]);
    api.createStudent.mockResolvedValue(student);
    render(<StudentsPage />);
    await screen.findByText('A Student');
    fireEvent.click(screen.getByRole('button', { name: 'Add student' }));

    const accountPicker = await screen.findByRole('combobox', { name: 'Eligible student account' });
    await waitFor(() => expect(accountPicker).toHaveTextContent('Alex Student'));
    fireEvent.change(accountPicker, { target: { value: 'eligible-membership-1' } });
    fireEvent.change(screen.getByPlaceholderText('e.g. EXZ-2026-001'), { target: { value: 'EXZ-2026-002' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    await waitFor(() => expect(api.createStudent).toHaveBeenCalledWith(expect.objectContaining({
      membershipId: 'eligible-membership-1',
      studentNumber: 'EXZ-2026-002',
    })));
  });

  it('shows an actionable error when eligible student accounts cannot be retrieved', async () => {
    api.listEligibleStudentMemberships.mockRejectedValue(new Error('Network unavailable'));
    render(<StudentsPage />);
    await screen.findByText('A Student');
    fireEvent.click(screen.getByRole('button', { name: 'Add student' }));

    expect(await screen.findByText('Eligible student accounts could not be loaded.')).toBeInTheDocument();
  });

  it('explains when no accepted student memberships are eligible', async () => {
    api.listEligibleStudentMemberships.mockResolvedValue([]);
    render(<StudentsPage />);
    await screen.findByText('A Student');
    fireEvent.click(screen.getByRole('button', { name: 'Add student' }));

    expect(await screen.findByText('No eligible accepted student accounts found.')).toBeInTheDocument();
  });

  it('renders a recoverable directory error when student data cannot load', async () => {
    api.listStudents.mockRejectedValue(new Error('API unavailable'));
    render(<StudentsPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Student records could not be loaded.');
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument();
  });

});
