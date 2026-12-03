import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SubjectsPage } from './SubjectsPage';
vi.mock('../services/api/academic',()=>({listSubjects:vi.fn().mockResolvedValue([]),createSubject:vi.fn(),updateSubject:vi.fn(),archiveSubject:vi.fn()}));
describe('SubjectsPage',()=>{it('shows an empty state when the workspace has no subjects',async()=>{render(<MemoryRouter><SubjectsPage/></MemoryRouter>);expect(screen.getByRole('heading',{name:'Subjects'})).toBeTruthy();await waitFor(()=>expect(screen.getByText('No subjects found. Add your first subject.')).toBeTruthy());});});