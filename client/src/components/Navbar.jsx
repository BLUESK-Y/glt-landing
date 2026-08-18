import { motion, useReducedMotion, useScroll, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { useCampaign } from '../context/CampaignContext';
import { EASE } from '../lib/motion';
import { Button } from './Button';

export function Navbar() {
  const { openCampaign } = useCampaign();
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [lifted, setLifted] = useState(false);
  const location = useLocation();
  const atHome = location.pathname === '/';

  useMotionValueEvent(scrollY, 'change', (y) => setLifted(y > 12));

  return (
    <motion.nav
      initial={reduce ? false : { y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={[
        'sticky top-0 z-50 backdrop-blur-md transition-colors duration-200',
        lifted ? 'bg-ink/90 border-b border-line-soft' : 'bg-ink/60 border-b border-transparent',
      ].join(' ')}
    >
      <div className="wrap flex h-20 items-center gap-7">
        <Link
          to="/#top"
          onClick={(e) => {
            if (atHome) {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            }
          }}
          className="font-display text-[21px] font-black tracking-[-0.03em]"
          aria-label="Ground Link Technology — home"
        >
          GL<span className="text-signal">T</span>
        </Link>

        <div className="ml-auto flex items-center gap-2.5">
          <Button
            variant="ghost"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => window.alert('The client portal opens here for brands with a live campaign.')}
          >
            Client login
          </Button>
          <Button variant="primary" size="sm" onClick={openCampaign}>
            Run a campaign
          </Button>
        </div>
      </div>
    </motion.nav>
  );
}
