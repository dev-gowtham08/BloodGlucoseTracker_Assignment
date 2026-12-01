import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Reports from '../components/Reports';
import ReadingList from '../components/ReadingList';

afterEach(cleanup);

it('shows report statistics, daily slots and friendly empty states', () => {
  const empty = { start: '2026-09-01', end: '2026-09-30', count: 0, highest: null, lowest: null, average: null };
  const daily = { start: '2026-10-15', end: '2026-10-15', count: 1, highest: 110, lowest: 110, average: 110, readings: [{ id: 1, slot: 'morning', value: 110 }] };
  render(<Reports reports={{ daily, monthToDate: daily, monthly: empty }} loading={false} error="" onRetry={() => {}} />);
  expect(screen.getByText('Morning (fasting)')).toBeTruthy();
  expect(screen.getAllByText('110.0')).toHaveLength(2);
  expect(screen.getByText(/1 Sept? 2026 – 30 Sept? 2026/)).toBeTruthy();
  expect(screen.getByText('No readings for this period yet.')).toBeTruthy();
});

it('shows a retry action instead of an empty list when readings fail to load', async () => {
  const retry = vi.fn();
  render(<ReadingList readings={[]} loading={false} error="Unable to connect" onRetry={retry} />);
  expect(screen.getByRole('alert').textContent).toContain('Unable to connect');
  expect(screen.queryByText('No readings yet')).toBeNull();
  await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledOnce();
});
