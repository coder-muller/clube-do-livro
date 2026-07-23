import { AnimatePresence, motion } from "motion/react";

export function Toast({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-6 z-[200] -translate-x-1/2 px-4 py-2.5 text-[13.5px]"
          style={{
            background: "var(--color-ink)",
            color: "var(--color-paper)",
            borderRadius: "var(--radius-sm)",
            boxShadow: "var(--shadow-modal)",
          }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
