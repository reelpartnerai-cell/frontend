import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ContactForm } from '@/components/forms/contact-form';
import { ApiError } from '@/services/api-client';

const submit = vi.fn();
vi.mock('@/services/contact.service', () => ({ contactService: {
    // Rejections are created outside the vi.fn spy: vitest re-derives spy results and reports them as unhandled.
    submit: (...a: unknown[]) => {
      const r = submit(...a);
      return r instanceof Error ? Promise.reject(r) : r;
    },
  } }));

const setup = () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContactForm />
    </QueryClientProvider>,
  );
  return userEvent.setup();
};

beforeEach(() => submit.mockReset());

describe('ContactForm', () => {
  it('validates required fields', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText(/please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/please write at least 10 characters/i)).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
  });

  it('submits and confirms receipt', async () => {
    submit.mockResolvedValue({ received: true });
    const user = setup();
    await user.type(screen.getByLabelText(/your name/i), 'Sam Contact');
    await user.type(screen.getByLabelText(/^email/i), 'sam@example.com');
    await user.type(screen.getByLabelText(/subject/i), 'Book a call');
    await user.type(screen.getByLabelText(/message/i), 'I would like to book a meeting please.');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByTestId('contact-success')).toBeInTheDocument();
    expect(submit.mock.calls[0][0]).toMatchObject({ fullName: 'Sam Contact', email: 'sam@example.com' });
  });

  it('shows the server error and does not claim success', async () => {
    submit.mockReturnValue(new ApiError('Too many requests. Please slow down.', 429));
    const user = setup();
    await user.type(screen.getByLabelText(/your name/i), 'Sam Contact');
    await user.type(screen.getByLabelText(/^email/i), 'sam@example.com');
    await user.type(screen.getByLabelText(/subject/i), 'Hi');
    await user.type(screen.getByLabelText(/message/i), 'A reasonably long message.');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText(/too many requests/i)).toBeInTheDocument();
    expect(screen.queryByTestId('contact-success')).not.toBeInTheDocument();
  });
});
