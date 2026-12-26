import { Flame } from "lucide-react";

export default function DailyGoalCard({ dashboard }) {

    const submissions =
        dashboard.recent.recentAcSubmissionList.length;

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

            <div className="flex items-center gap-3">

                <Flame className="text-orange-500"/>

                <h2 className="text-2xl font-bold">

                    Daily Goal

                </h2>

            </div>

            <h1 className="text-6xl font-bold mt-8">

                {submissions}

            </h1>

            <p className="mt-3 text-slate-500">

                Recent accepted submissions

            </p>

        </div>

    );

}