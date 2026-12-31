import { motion } from "framer-motion";
import {
  FaLaptopCode,
  FaLightbulb,
  FaStickyNote,
  FaPen,
} from "react-icons/fa";

export default function ProblemSolvingArt() {
  return (
    <div className="relative w-full max-w-[460px] lg:max-w-none mx-auto h-[320px] sm:h-[460px] lg:h-[600px] overflow-hidden">

      {/* Background Glow */}
      <div
        className="
          absolute
          inset-0
          flex
          items-center
          justify-center
        "
      >
        <div
          className="
            w-52
            h-52
            sm:w-72
            sm:h-72
            lg:w-80
            lg:h-80
            rounded-full
            bg-sky-300/20
            blur-3xl
          "
        />
      </div>

      {/* Notebook */}

      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{
          duration: 5,
          repeat: 2,
        }}
        className="
          absolute
          top-4
          left-2
          sm:top-10
          sm:left-8
          lg:top-12
          lg:left-16
          bg-white
          rounded-2xl
          sm:rounded-3xl
          shadow-xl
          p-3.5
          sm:p-5
          lg:p-6
          w-32
          sm:w-44
          lg:w-48
        "
      >
        <div className="flex items-center gap-2 mb-2 sm:mb-3 text-xs sm:text-base">
          <FaStickyNote className="text-sky-500 shrink-0" />
          <span className="font-semibold">
            Notes
          </span>
        </div>

        <div className="space-y-1.5 sm:space-y-2">
          <div className="h-1.5 sm:h-2 bg-sky-100 rounded"></div>
          <div className="h-1.5 sm:h-2 bg-sky-100 rounded"></div>
          <div className="h-1.5 sm:h-2 bg-sky-100 rounded w-2/3"></div>
        </div>
      </motion.div>

      {/* Lightbulb */}

      <motion.div
        animate={{
          y: [0, -14, 0],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 4,
          repeat: 2,
        }}
        className="
          absolute
          top-4
          right-3
          sm:top-6
          sm:right-12
          lg:right-20
          bg-yellow-100
          p-3
          sm:p-4
          lg:p-5
          rounded-full
          shadow-lg
        "
      >
        <FaLightbulb
          className="text-yellow-500 w-6 h-6 sm:w-8 sm:h-8 lg:w-9 lg:h-9"
        />
      </motion.div>

      {/* Laptop */}

      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 6,
          repeat: 2,
        }}
        className="
          absolute
          left-1/2
          top-1/2
          -translate-x-1/2
          -translate-y-1/2
          bg-white
          rounded-2xl
          sm:rounded-3xl
          shadow-2xl
          p-5
          sm:p-7
          lg:p-8
          w-[220px]
          sm:w-72
          lg:w-80
        "
      >
        <div className="flex items-center gap-2.5 sm:gap-3 mb-3 sm:mb-4">
          <FaLaptopCode
            className="text-sky-500 w-5 h-5 sm:w-7 sm:h-7 shrink-0"
          />
          <h3 className="font-bold text-sm sm:text-base">
            Solving Problem
          </h3>
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          <div className="h-2.5 sm:h-3 bg-slate-200 rounded w-full"></div>
          <div className="h-2.5 sm:h-3 bg-sky-300 rounded w-4/5"></div>
          <div className="h-2.5 sm:h-3 bg-slate-200 rounded w-3/5"></div>
          <div className="h-2.5 sm:h-3 bg-sky-300 rounded w-5/6"></div>
        </div>
      </motion.div>

      {/* Pencil */}

      <motion.div
        animate={{
          rotate: [-10, 10, -10],
        }}
        transition={{
          duration: 5,
          repeat: 2,
        }}
        className="
          absolute
          bottom-5
          left-4
          sm:bottom-14
          sm:left-12
          lg:bottom-20
          lg:left-20
          bg-white
          p-3
          sm:p-4
          lg:p-5
          rounded-full
          shadow-lg
        "
      >
        <FaPen
          className="text-sky-500 w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6"
        />
      </motion.div>

      {/* Sticky Idea */}

      <motion.div
        animate={{
          y: [0, -10, 0],
        }}
        transition={{
          duration: 4,
          repeat: 2,
        }}
        className="
          absolute
          bottom-5
          right-2
          sm:bottom-14
          sm:right-8
          lg:bottom-20
          lg:right-12
          bg-sky-100
          rounded-2xl
          px-4
          py-2.5
          sm:px-6
          sm:py-4
          shadow-lg
        "
      >
        <p className="font-semibold text-xs sm:text-sm lg:text-base whitespace-nowrap">
          HashMap 💡
        </p>
      </motion.div>

    </div>
  );
}