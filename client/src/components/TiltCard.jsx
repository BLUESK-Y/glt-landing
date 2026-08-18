import { motion } from 'framer-motion';

import { useTilt } from '../lib/useTilt';

/** A panel with a subtle pointer-tracked 3D tilt. Forwards className/children as-is. */
export function TiltCard({ className = '', children }) {
  const tilt = useTilt(5);

  return (
    <motion.div
      ref={tilt.ref}
      style={tilt.style}
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={className}
      {...tilt.handlers}
    >
      {children}
    </motion.div>
  );
}
