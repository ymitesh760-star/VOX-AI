import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl border border-slate-800/80 bg-[#0D1322]/80 backdrop-blur-xl shadow-lg shadow-black/20 ${
        hover ? 'transition-colors hover:border-blue-500/40 hover:bg-[#11192E]/90' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}
