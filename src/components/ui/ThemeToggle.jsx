import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme();

  return (
    <button
      onClick={toggle}
      className={`relative w-14 h-7 rounded-full transition-colors duration-300 focus-visible:outline-accent ${className}`}
      style={{
        background: isDark
          ? 'linear-gradient(135deg, #6C47FF, #A78BFA)'
          : 'linear-gradient(135deg, #F59E0B, #FDE68A)',
      }}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <motion.div
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 36 }}
        className="absolute top-1 flex items-center justify-center w-5 h-5 rounded-full bg-white"
        style={{ left: isDark ? 'calc(100% - 24px)' : '4px' }}
      >
        <motion.div
          key={isDark ? 'moon' : 'sun'}
          initial={{ scale: 0.6, rotate: -30, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.2 }}
        >
          {isDark
            ? <Moon size={11} style={{ color: '#6C47FF' }} />
            : <Sun size={11} style={{ color: '#F59E0B' }} />
          }
        </motion.div>
      </motion.div>
    </button>
  );
}
