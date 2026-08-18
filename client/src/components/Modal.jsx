import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef } from 'react';

import { EASE, springSoft } from '../lib/motion';
import { Close } from './Icons';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessible dialog: scrim dismiss, Escape dismiss, focus moved in on open,
 * Tab cycled inside, and focus returned to the trigger on close.
 */
export function Modal({ open, onClose, title, subtitle, children, labelId = 'modal-title' }) {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (open) triggerRef.current = document.activeElement;
    else triggerRef.current?.focus?.();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    // Focus the panel itself, not the first control: it puts a screen reader at
    // the dialog title and starts Tab at the top, without parking a focus ring
    // on the close button the moment the dialog appears.
    const id = requestAnimationFrame(() => panelRef.current?.focus?.());
    return () => cancelAnimationFrame(id);
  }, [open]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const nodes = [...(panelRef.current?.querySelectorAll(FOCUSABLE) ?? [])].filter(
        (el) => el.offsetParent !== null,
      );
      if (nodes.length === 0) return;

      const first = nodes[0];
      const last = nodes[nodes.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose],
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 flex items-end justify-center bg-[rgba(4,4,6,.82)] p-0 backdrop-blur-sm sm:items-center sm:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, ease: EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.15, ease: EASE } }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelId}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            // Dismissal is deliberately quick and not a spring: a spring settles
            // asymptotically, which reads as a dialog that lingers after you
            // have already decided to leave.
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.18, ease: EASE } }
            }
            transition={reduce ? { duration: 0.15 } : springSoft}
            className="relative flex max-h-[92vh] w-full max-w-[560px] flex-col overflow-hidden border border-line bg-panel-2 outline-none sm:max-h-[88vh]"
          >
            <header className="flex items-start gap-4 border-b border-line-soft px-6 py-5">
              <div className="min-w-0">
                <h2 id={labelId} className="text-[20px] font-extrabold">
                  {title}
                </h2>
                {subtitle && <p className="mt-1 text-[13.5px] text-muted">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mt-1 -mr-2 ml-auto grid h-11 w-11 shrink-0 cursor-pointer place-items-center text-muted transition-colors duration-200 hover:bg-hover hover:text-text"
              >
                <Close width={22} height={22} />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
