interface Props {
  status: 'eligible' | 'applied' | 'documents-pending' | 'not-eligible' | 'available' | 'missing' | 'expired' | 'pending' | string;
  size?: 'sm' | 'md';
}

const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
  'eligible': { bg: 'bg-success/10', text: 'text-success', label: 'Eligible' },
  'applied': { bg: 'bg-teal/10', text: 'text-teal', label: 'Applied' },
  'documents-pending': { bg: 'bg-saffron/10', text: 'text-saffron', label: 'Docs Pending' },
  'not-eligible': { bg: 'bg-muted/10', text: 'text-muted', label: 'Not Eligible' },
  'available': { bg: 'bg-success/10', text: 'text-success', label: 'Available' },
  'missing': { bg: 'bg-error/10', text: 'text-error', label: 'Missing' },
  'expired': { bg: 'bg-saffron/10', text: 'text-saffron', label: 'Expired' },
  'pending': { bg: 'bg-saffron/10', text: 'text-saffron', label: 'Pending' },
};

export default function StatusBadge({ status, size = 'sm' }: Props) {
  const config = statusConfig[status] || { bg: 'bg-muted/10', text: 'text-muted', label: status };
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${
      size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
    } ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
}

