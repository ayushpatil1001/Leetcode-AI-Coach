import { motion } from "framer-motion";

export default function AnimatedCard({ children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, delay }}
      className="w-full min-w-0"
    >
      {children}
    </motion.div>
  );
}