import { motion } from 'framer-motion';

interface Props {
  isActive: boolean;
  barCount?: number;
  color?: 'teal' | 'forest' | 'saffron';
}

export default function WaveformVisualizer({
  isActive,
  barCount = 16,
  color = 'teal',
}: Props) {
  const bars = Array.from({ length: barCount }, (_, i) => i);

  const colorClasses = {
    teal: 'bg-teal',
    forest: 'bg-forest',
    saffron: 'bg-saffron-dark',
  };

  return (
    <div className="flex items-center justify-center gap-1 h-12 px-4 py-2 bg-cream/70 rounded-2xl border border-forest/10">
      {bars.map((_, index) => {
        // Compute diverse heights
        const minHeight = 6;
        const maxHeight = 36;
        const duration = 0.4 + (index % 5) * 0.12;

        return (
          <motion.span
            key={index}
            className={`w-1 rounded-full ${colorClasses[color]}`}
            animate={
              isActive
                ? {
                    height: [minHeight, maxHeight - (index % 4) * 6, minHeight + 4, minHeight],
                    opacity: [0.6, 1, 0.7, 0.6],
                  }
                : {
                    height: minHeight,
                    opacity: 0.3,
                  }
            }
            transition={
              isActive
                ? {
                    duration,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                    delay: index * 0.04,
                  }
                : { duration: 0.2 }
            }
          />
        );
      })}
    </div>
  );
}
