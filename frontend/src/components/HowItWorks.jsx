import Reveal from "./Reveal";
import { TypeAnimation } from "react-type-animation";

export default function HowItWorks() {
  return (
    <section className="py-16 sm:py-28 lg:py-36 px-4 sm:px-6">

      <div className="max-w-6xl mx-auto">

        <Reveal>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-center text-slate-800">
            How Our AI Coach Works
          </h2>

          <p className="text-center text-gray-500 mt-4 sm:mt-5 text-base sm:text-lg">
            Learn DSA without copying solutions.
          </p>
        </Reveal>

        <div className="mt-12 sm:mt-20 lg:mt-24 space-y-14 sm:space-y-24 lg:space-y-28">

          <Reveal>
            <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">

              <div className="
                bg-white
                p-5
                sm:p-8
                rounded-2xl
                sm:rounded-3xl
                shadow-xl
              ">
                <input
                  className="
                    w-full
                    p-3.5
                    sm:p-4
                    rounded-xl
                    border
                    border-slate-200
                    text-sm
                    sm:text-base
                    text-slate-700
                  "
                  value="leetcode.com/problems/two-sum"
                  readOnly
                />
              </div>

              <div>
                <h3 className="text-2xl sm:text-4xl font-bold text-slate-800">
                  Paste Any Problem
                </h3>

                <p className="mt-3 sm:mt-4 text-gray-500 text-sm sm:text-base">
                  Paste a LeetCode URL or full statement.
                </p>
              </div>

            </div>
          </Reveal>

          <Reveal>
            <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">

              <div className="order-2 md:order-1">
                <h3 className="text-2xl sm:text-4xl font-bold text-slate-800">
                  AI Generates Hints
                </h3>

                <p className="mt-3 sm:mt-4 text-gray-500 text-sm sm:text-base">
                  Get progressive hints instead of answers.
                </p>
              </div>

              <div className="
                order-1
                md:order-2
                bg-white
                p-5
                sm:p-8
                rounded-2xl
                sm:rounded-3xl
                shadow-xl
              ">
                <h4 className="font-bold text-slate-800">
                  Hint #1
                </h4>

                <p className="mt-2 sm:mt-3 text-gray-500 text-sm sm:text-base">
                  Think about storing previously seen values.
                </p>
              </div>

            </div>
          </Reveal>

          <Reveal>
            <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">

              <div className="
                bg-white
                p-3.5
                sm:p-5
                rounded-2xl
                sm:rounded-3xl
                shadow-xl
                min-w-0
              ">
                <div
                className="
                  min-h-[250px]
                  sm:min-h-[320px]
                  rounded-xl
                  sm:rounded-2xl
                  bg-slate-900
                  p-5
                  sm:p-8
                  shadow-2xl
                  overflow-x-auto
                  font-mono
                  text-xs
                  sm:text-sm
                "
              >
                {/* Editor Header */}
                <div className="flex gap-2 mb-4">
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-400 rounded-full"></div>
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-yellow-400 rounded-full"></div>
                  <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-400 rounded-full"></div>
                </div>

                <TypeAnimation
                  sequence={[
                `function twoSum(nums, target) {
  const map = new Map();

  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];

    if (map.has(complement)) {
      return [map.get(complement), i];
    }
    map.set(nums[i], i);
  }
}`,
                  ]}
                  speed={80}
                  cursor={true}
                  repeat={2}
                  className="text-slate-200 whitespace-pre-wrap break-words block"
                />
              </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-4xl font-bold text-slate-800">
                  Solve Yourself
                </h3>

                <p className="mt-3 sm:mt-4 text-gray-500 text-sm sm:text-base">
                  Build problem-solving skills.
                </p>
              </div>

            </div>
          </Reveal>

        </div>

      </div>

    </section>
  );
}