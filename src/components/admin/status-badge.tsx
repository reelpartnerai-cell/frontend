import { Badge } from '@/components/ui/misc';
import { STATUS_LABELS } from '@/constants';
import type { EnquiryStatus } from '@/types/domain';

const variant: Record<EnquiryStatus, 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info'> = {
  NEW: 'default', CONTACTED: 'info', QUALIFIED: 'info', IN_DISCUSSION: 'warning', CONFIRMED: 'success', IN_PRODUCTION: 'warning', DELIVERED: 'success', CANCELLED: 'danger',
};

export function StatusBadge({ status }: { status: EnquiryStatus }) {
  return <Badge variant={variant[status]}>{STATUS_LABELS[status] ?? status}</Badge>;
}
