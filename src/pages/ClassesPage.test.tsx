import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ClassesPage } from './ClassesPage';
vi.mock('../services/api/academic',()=>({listClasses:vi.fn().mockResolvedValue([]),listSubjects:vi.fn().mockResolvedValue([]),createClass:vi.fn(),updateClass:vi.fn(),archiveClass:vi.fn(),listSubjects:vi.fn().mockResolvedValue([]),createSubject:vi.fn(),updateSubject:vi.fn(),archiveSubject:vi.fn()}));
describe('ClassesPage',()=>{it('shows the class management screen and empty state',async()=>{render(<MemoryRouter><ClassesPage/></MemoryRouter>);expect(screen.getByRole('heading',{name:'Classes'})).toBeTruthy();await waitFor(()=>expect(screen.getByText('No classes found. Add your first class.')).toBeTruthy());});});