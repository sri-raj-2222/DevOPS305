import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: string; positive: boolean };
  accentColor?: string;
}

export default function MetricCard({ title, value, subtitle, icon: Icon, trend, accentColor = '#166534' }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-2xl p-5 border border-forest/8 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: accentColor + '15', color: accentColor }}
        >
          <Icon size={20} />
        </div>
        {trend && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
            trend.positive ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
          }`}>
            {trend.value}
          </span>
        )}
      </div>
      <p className="text-sm text-muted font-medium">{title}</p>
      <p className="text-2xl font-bold text-primary-text mt-0.5">{value}</p>
      {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
    </motion.div>
  );
}

