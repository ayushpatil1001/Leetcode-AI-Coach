import { motion } from "framer-motion";

export default function FeatureCard({
  title,
  description,
  icon,
}) {
  return (
    <motion.div
      whileHover={{
        scale: 1.03,
        y: -6
      }}
      className="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 shadow-lg"
    >
      <div className="text-sky-500 text-3xl sm:text-4xl mb-3 sm:mb-4">
        {icon}
      </div>

      <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3 text-slate-800">
        {title}
      </h3>

      <p className="text-sm sm:text-base text-gray-600">
        {description}
      </p>
    </motion.div>
  );
}