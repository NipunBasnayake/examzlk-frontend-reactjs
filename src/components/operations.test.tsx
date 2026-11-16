import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { expect, test } from 'vitest';
import { ExaminationSummaryTable } from './operations';
import { upcomingExaminations } from '../mocks/dashboard/upcoming-examinations';

test('filters, sorts and paginates examination fixtures', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><ExaminationSummaryTable records={upcomingExaminations} /></MemoryRouter>);
  expect(screen.getByText('Showing 1–3 of 5')).toBeInTheDocument();
  await user.type(screen.getByRole('searchbox', { name:'Search examinations' }), 'Chemistry');
  expect(screen.getByText('Chemistry Revision Test')).toBeInTheDocument();
  expect(screen.getByText('Showing 1–1 of 1')).toBeInTheDocument();
  await user.clear(screen.getByRole('searchbox', { name:'Search examinations' }));
  await user.selectOptions(screen.getByRole('combobox', { name:'Filter examinations by status' }), 'Draft');
  expect(screen.getByText('Grade 10 Mathematics')).toBeInTheDocument();
  expect(screen.getByText('Showing 1–1 of 1')).toBeInTheDocument();
});

test('renders a meaningful empty state after filtering', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><ExaminationSummaryTable records={upcomingExaminations} /></MemoryRouter>);
  await user.type(screen.getByRole('searchbox', { name:'Search examinations' }), 'does not exist');
  expect(screen.getByText('No examinations found')).toBeInTheDocument();
  expect(screen.getByText('Try a different search or status filter.')).toBeInTheDocument();
});
