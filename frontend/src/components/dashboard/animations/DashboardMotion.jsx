import { motion } from "framer-motion";

export default function DashboardMotion({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="flex flex-col gap-6 sm:gap-7"
    >
      {children}
    </motion.div>
  );
}