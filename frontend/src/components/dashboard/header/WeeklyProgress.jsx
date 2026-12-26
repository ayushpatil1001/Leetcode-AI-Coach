import { motion } from "framer-motion";

export default function WeeklyProgress() {

    const progress = 68;

    return (

        <div
            className="
                bg-white
                rounded-3xl
                shadow-xl
                border
                border-slate-200
                p-8
            "
        >

            <h2 className="text-2xl font-bold">

                Weekly Progress

            </h2>

            <p className="text-slate-500 mt-2">

                Keep solving problems every day.

            </p>

            <div className="mt-8">

                <div className="flex justify-between">

                    <span>

                        Goal

                    </span>

                    <span>

                        {progress}%

                    </span>

                </div>

                <div className="w-full bg-slate-200 rounded-full h-4 mt-3">

                    <motion.div

                        initial={{width:0}}

                        animate={{
                            width:`${progress}%`
                        }}

                        transition={{
                            duration:1.5
                        }}

                        className="
                            h-4
                            rounded-full
                            bg-gradient-to-r
                            from-sky-500
                            to-blue-600
                        "

                    />

                </div>

            </div>

            <button
                className="
                    mt-8
                    w-full
                    py-4
                    rounded-2xl
                    bg-sky-500
                    text-white
                    font-semibold
                    hover:bg-sky-600
                    transition
                "
            >

                Continue Solving

            </button>

        </div>

    );

}