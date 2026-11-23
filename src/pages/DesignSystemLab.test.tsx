import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { DesignSystemLab } from './DesignSystemLab';

test('supports tabs, select, form controls, dialog and theme toggle', async () => {
  const user = userEvent.setup();
  render(<DesignSystemLab />);
  expect(screen.getByRole('heading', { name: 'Design System Lab' })).toBeInTheDocument();
  await user.click(screen.getByRole('tab', { name: 'Components' }));
  expect(screen.getByRole('button', { name: 'Primary action' })).toBeInTheDocument();
  await user.selectOptions(screen.getByLabelText('Subject'), 'Chemistry');
  expect(screen.getByLabelText('Subject')).toHaveValue('Chemistry');
  await user.click(screen.getByRole('button', { name: 'Open confirmation dialog' }));
  expect(screen.getByRole('dialog', { name: 'Publish examination?' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /theme/i }));
  expect(document.documentElement.dataset.theme).toBe('dark');
});

test('renders multilingual content without clipping it into placeholders', async () => {
  const user = userEvent.setup();
  render(<DesignSystemLab />);
  expect(screen.getByText(/සිංහල පරීක්ෂණ කළමනාකරණය/)).toBeInTheDocument();
  expect(screen.getByText(/தேர்வு மேலாண்மை/)).toBeInTheDocument();
  await user.click(screen.getByRole('tab', { name: 'Components' }));
  expect(screen.getByText('Instructions')).toBeInTheDocument();
});
