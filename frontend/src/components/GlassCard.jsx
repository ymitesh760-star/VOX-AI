import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hover = false, ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      className={`relative overflow-hidden rounded-2xl border border-white/[0.085] bg-gradient-to-br from-[#17232c]/95 via-[#111a23]/95 to-[#101720]/95 backdrop-blur-2xl shadow-[0_18px_50px_rgba(0,0,0,0.20)] ${
        hover ? 'transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-200/25 hover:shadow-[0_22px_55px_rgba(0,0,0,0.28)]' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}