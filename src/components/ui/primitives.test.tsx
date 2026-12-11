import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './button';
import { Card, CardTitle } from './card';
import { Badge } from './badge';
import { Dialog } from './dialog';

describe('shared UI primitives', () => {
  it('renders consistent button variants and loading state', () => {
    render(<Button variant="secondary" loading>Saving</Button>);
    expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('data-slot', 'button');
  });
  it('renders card and badge semantic slots', () => {
    render(<Card><CardTitle>Audit log</CardTitle><Badge variant="success">Success</Badge></Card>);
    expect(screen.getByText('Audit log')).toBeInTheDocument();
    expect(screen.getByText('Success')).toHaveAttribute('data-slot', 'badge');
  });
  it('closes the accessible dialog on Escape', () => {
    const onOpenChange=vi.fn();
    render(<Dialog open onOpenChange={onOpenChange} title="Confirm action"><button>Continue</button></Dialog>);
    expect(screen.getByRole('dialog', {name:'Confirm action'})).toBeInTheDocument();
    fireEvent.keyDown(document, {key:'Escape'});
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
