interface Props {
  title: string;
  subtitle?: string;
  action?: { label: string; onClick: () => void };
}

export default function SectionHeader({ title, subtitle, action }: Props) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        <h2 className="text-lg font-bold text-primary-text">{title}</h2>
        {subtitle && <p className="text-sm text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="text-sm font-semibold text-teal hover:text-teal-light transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

