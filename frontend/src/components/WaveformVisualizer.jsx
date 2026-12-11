import { motion } from 'framer-motion';

const BAR_HEIGHTS = [
  28, 45, 62, 38, 78, 92, 54, 40, 85, 68, 48, 74, 95, 60, 42, 70, 88, 52, 36, 65,
  80, 50, 44, 72, 90, 58, 35, 64, 76, 46, 82, 56, 40, 68, 86, 52, 38, 60, 48, 32
];

export default function WaveformVisualizer({ isPlaying = false, progress = 0 }) {
  const activeIndex = Math.floor((progress / 100) * BAR_HEIGHTS.length);

  return (
    <div
      className="flex items-center justify-between gap-1 h-20 w-full px-3 py-2 rounded-xl bg-[#10111F]/90 border border-[#2D2F4E]/80"
      aria-label="Audio waveform visualization"
    >
      {BAR_HEIGHTS.map((height, idx) => {
        const isPassed = idx <= activeIndex && progress > 0;
        return (
          <motion.div
            key={idx}
            className={`flex-1 rounded-full transition-colors duration-150 ${
              isPassed
                ? 'bg-gradient-to-t from-[#7865FF] via-[#A78BFA] to-[#52E0C0]'
                : 'bg-[#2D2F4E]/80'
            }`}
            animate={
              isPlaying
                ? {
                    height: [
                      `${Math.max(18, height * 0.6)}%`,
                      `${height}%`,
                      `${Math.max(20, height * 0.75)}%`
                    ]
                  }
                : { height: `${height}%` }
            }
            transition={
              isPlaying
                ? {
                    duration: 0.6 + (idx % 5) * 0.12,
                    repeat: Infinity,
                    repeatType: 'reverse',
                    ease: 'easeInOut'
                  }
                : { duration: 0.2 }
            }
          />
        );
      })}
    </div>
  );
}
