import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SubjectsPage } from './AcademicPages';
vi.mock('../services/api/academic',()=>({listSubjects:vi.fn().mockResolvedValue([]),createSubject:vi.fn().mockResolvedValue({id:'1'}),updateSubject:vi.fn(),archiveSubject:vi.fn(),listClasses:vi.fn().mockResolvedValue([]),listClasses:vi.fn().mockResolvedValue([]),listSubjectsForClasses:vi.fn()}));
describe('SubjectsPage',()=>{it('shows the empty state and opens the create form',async()=>{render(<SubjectsPage/>);expect(await screen.findByText('No subjects yet')).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:/add subject/i}));expect(screen.getByRole('dialog')).toBeTruthy();expect(screen.getByLabelText('Subject code')).toBeTruthy();});});
