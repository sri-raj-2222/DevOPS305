import { FlaskConical } from 'lucide-react';
import { motion } from 'framer-motion';

export default function DemoModeBadge() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-3 right-3 z-50 flex items-center gap-1.5 bg-saffron/10 border border-saffron/30 text-saffron px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-sm shadow-sm"
    >
      <FlaskConical size={14} />
      <span>Prototype Demo</span>
    </motion.div>
  );
}

