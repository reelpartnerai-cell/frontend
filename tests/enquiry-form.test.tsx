import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EnquiryForm } from '@/components/forms/enquiry-form';
import { selectPackage } from '@/lib/package-select';
import { ApiError } from '@/services/api-client';

const submit = vi.fn();
const uploadEnquiryFile = vi.fn();

vi.mock('@/services/enquiry.service', () => ({ enquiryService: { submit: (...a: unknown[]) => submit(...a) } }));
vi.mock('@/services/upload.service', () => ({ uploadService: { uploadEnquiryFile: (...a: unknown[]) => uploadEnquiryFile(...a) } }));
vi.mock('@/services/package.service', () => ({
  packageService: {
    listPublic: vi.fn().mockResolvedValue([
      { slug: 'single-reel', name: 'Single Reel', description: '', price: 99, currency: 'USD', packageType: 'ONE_TIME', numberOfVideos: 1, features: [], isRecommended: false },
      { slug: 'three-reels', name: 'Three Reels', description: '', price: 249, currency: 'USD', packageType: 'ONE_TIME', numberOfVideos: 3, features: [], isRecommended: true },
    ]),
  },
}));

function setup() {
  const user = userEvent.setup({ applyAccept: false });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <EnquiryForm />
    </QueryClientProvider>,
  );
  return user;
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/describe your business/i), 'We roast single-origin coffee for home brewers.');
  await user.type(screen.getByLabelText(/^business name/i), 'Acme Coffee');
  await user.selectOptions(screen.getByLabelText(/^industry/i), 'Food & Beverage');
  await user.type(screen.getByLabelText(/your name/i), 'Jane Customer');
  await user.type(screen.getByLabelText(/^email/i), 'jane@example.com');
  await user.type(screen.getByLabelText(/^country/i), 'United States');
  await user.click(screen.getByLabelText(/i agree that reelpartner/i));
}

beforeEach(() => {
  submit.mockReset();
  uploadEnquiryFile.mockReset();
});

describe('EnquiryForm', () => {
  it('shows the fields for each creation mode', async () => {
    const user = setup();
    expect(screen.getByLabelText(/describe your business/i)).toBeInTheDocument();
    await user.click(screen.getByLabelText(/use my website/i));
    expect(screen.getByLabelText(/^your website/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/describe your business/i)).not.toBeInTheDocument();
    await user.click(screen.getByLabelText(/copy a reel i like/i));
    expect(screen.getByLabelText(/link to the reel/i)).toBeInTheDocument();
    expect(screen.getByText(/reference video/i)).toBeInTheDocument();
  });

  it('blocks submission and shows accessible errors when required fields are empty', async () => {
    const user = setup();
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByText(/please enter your business name/i)).toBeInTheDocument();
    expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/please agree so we can contact you/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^business name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(submit).not.toHaveBeenCalled();
  });

  it('requires a WhatsApp number when WhatsApp is the preferred method', async () => {
    const user = setup();
    await fillValid(user);
    await user.selectOptions(screen.getByLabelText(/preferred contact method/i), 'WHATSAPP');
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByText(/add your whatsapp number/i)).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();
  });

  it('submits a valid request with an idempotency key and shows the real reference number', async () => {
    submit.mockResolvedValue({ referenceNumber: 'RP-2026-000042' });
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByTestId('reference-number')).toHaveTextContent('RP-2026-000042');
    expect(submit).toHaveBeenCalledTimes(1);
    const [values, ctx] = submit.mock.calls[0];
    expect(values).toMatchObject({ creationMode: 'BUSINESS_DESCRIPTION', businessName: 'Acme Coffee', customerEmail: 'jane@example.com', consentGiven: true });
    expect(ctx.idempotencyKey).toMatch(/^[0-9a-f]{36}$/);
  });

  it('reuses the same idempotency key when the user retries after a failure', async () => {
    submit.mockRejectedValueOnce(new ApiError('Cannot reach the server.', 0, [], true)).mockResolvedValueOnce({ referenceNumber: 'RP-2026-000001' });
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByText(/cannot reach the server/i)).toBeInTheDocument();
    expect(screen.queryByTestId('enquiry-success')).not.toBeInTheDocument(); // never claims success on failure
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    await screen.findByTestId('enquiry-success');
    expect(submit.mock.calls[0][1].idempotencyKey).toBe(submit.mock.calls[1][1].idempotencyKey);
  });

  it('maps server-side field errors onto the form', async () => {
    submit.mockRejectedValue(new ApiError('Validation failed', 400, [{ field: 'customerEmail', message: 'That email domain is not accepted' }]));
    const user = setup();
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByText('That email domain is not accepted')).toBeInTheDocument();
  });

  it('pre-selects the package chosen from the pricing cards', async () => {
    setup();
    await screen.findByLabelText(/three reels/i);
    act(() => selectPackage('three-reels'));
    await waitFor(() => expect(screen.getByLabelText(/three reels/i)).toBeChecked());
  });

  it('rejects unsupported files on the client before uploading', async () => {
    const user = setup();
    const input = screen.getByTestId('file-input-BUSINESS_LOGO');
    await user.upload(input, new File(['x'], 'malware.exe', { type: 'application/x-msdownload' }));
    expect(await screen.findByText(/not an accepted file type/i)).toBeInTheDocument();
    expect(uploadEnquiryFile).not.toHaveBeenCalled();
  });

  it('uploads accepted files, attaches them, and requires permission confirmation', async () => {
    uploadEnquiryFile.mockResolvedValue({ sessionToken: 'sess', asset: { publicId: 'enquiries/s/1', fileName: 'logo.png', assetType: 'BUSINESS_LOGO' } });
    submit.mockResolvedValue({ referenceNumber: 'RP-2026-000003' });
    const user = setup();
    await user.upload(screen.getByTestId('file-input-BUSINESS_LOGO'), new File(['png'], 'logo.png', { type: 'image/png' }));
    await screen.findByLabelText('Uploaded');
    await fillValid(user);
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    expect(await screen.findByText(/confirm you have the right to use the files/i)).toBeInTheDocument();
    expect(submit).not.toHaveBeenCalled();

    await user.click(screen.getByLabelText(/i own, or have permission/i));
    await user.click(screen.getByRole('button', { name: /send my request/i }));
    await screen.findByTestId('enquiry-success');
    expect(submit.mock.calls[0][1]).toMatchObject({ uploadSessionToken: 'sess', assets: [{ publicId: 'enquiries/s/1' }] });
  });
});
