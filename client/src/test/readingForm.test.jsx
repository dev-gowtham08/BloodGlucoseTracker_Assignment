import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ReadingForm from '../components/ReadingForm';

afterEach(cleanup);

describe('reading form', () => {
  it('shows validation errors and submits a valid whole number', async () => {
    const save = vi.fn().mockResolvedValue();
    const user = userEvent.setup();
    render(<ReadingForm date="2026-10-15" busy={false} onSave={save} onCancel={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Add reading' }));
    expect(screen.getByRole('alert').textContent).toBe('Please enter a glucose value.');
    await user.type(screen.getByLabelText(/glucose value/i), '601');
    await user.click(screen.getByRole('button', { name: 'Add reading' }));
    expect(screen.getByRole('alert').textContent).toContain('between 40 and 600');
    await user.clear(screen.getByLabelText(/glucose value/i));
    await user.type(screen.getByLabelText(/glucose value/i), '110');
    await user.selectOptions(screen.getByLabelText('Time of day'), 'after_lunch');
    await user.click(screen.getByRole('button', { name: 'Add reading' }));
    expect(save).toHaveBeenCalledWith({ date: '2026-10-15', slot: 'after_lunch', value: 110 }, undefined);
  });

  it('shows a server error and retains the input', async () => {
    const user = userEvent.setup();
    const save = vi.fn().mockRejectedValue(new Error('You already have an After lunch reading for this date.'));
    render(<ReadingForm date="2026-10-15" busy={false} onSave={save} onCancel={() => {}} />);
    await user.type(screen.getByLabelText(/glucose value/i), '120');
    await user.click(screen.getByRole('button', { name: 'Add reading' }));
    expect((await screen.findByRole('alert')).textContent).toContain('already have');
    expect(screen.getByLabelText(/glucose value/i).value).toBe('120');
  });
});
