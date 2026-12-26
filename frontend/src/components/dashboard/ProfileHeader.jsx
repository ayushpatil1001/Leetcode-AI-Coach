import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function ProfileHeader({ dashboard }) {

    const user =
        dashboard?.profile?.matchedUser;

    if (!user) return null;

    const profile =
        user.profile || {};

    const stats =
        user.submitStats?.acSubmissionNum || [];

    const solved =
        stats.find(
            s => s.difficulty === "All"
        ) || { count: 0 };

    return (

        <motion.div

            initial={{ opacity:0,y:20 }}

            animate={{ opacity:1,y:0 }}

            transition={{ duration:0.5 }}

            className="
                bg-white
                rounded-3xl
                shadow-xl
                overflow-hidden
                mb-10
            "

        >

            {/* Banner */}

            <div
                className="
                    h-60
                    bg-gradient-to-r
                    from-sky-500
                    via-blue-500
                    to-indigo-600
                    relative
                "
            >

                <img

                    src={profile.userAvatar}

                    alt="avatar"

                    className="
                        absolute
                        left-10
                        bottom-[-55px]
                        w-32
                        h-32
                        rounded-full
                        border-4
                        border-white
                        object-cover
                        shadow-xl
                        bg-white
                    "

                />

            </div>

            <div className="pt-20 px-10 pb-10">

                <div className="flex justify-between">

                    <div>

                        <h1 className="text-4xl font-bold">

                            {profile.realName || user.username}

                        </h1>

                        <p className="mt-2 text-slate-600">

                            @{user.username}

                        </p>

                        <p className="mt-3 text-slate-500">

                            {profile.aboutMe}

                        </p>

                        <div className="mt-5 flex flex-wrap gap-6">

                            {

                                profile.school &&

                                <span>

                                    🎓 {profile.school}

                                </span>

                            }

                            {

                                profile.company &&

                                <span>

                                    💼 {profile.company}

                                </span>

                            }

                            {

                                profile.countryName &&

                                <span>

                                    🌍 {profile.countryName}

                                </span>

                            }

                        </div>

                    </div>

                    <div className="text-right">

                        <div className="grid grid-cols-2 gap-6">

                            <div>

                                <h2 className="text-4xl font-bold text-sky-600">

                                    {solved.count}

                                </h2>

                                <p className="text-slate-500">

                                    Problems Solved

                                </p>

                            </div>

                            <div>

                                <h2 className="text-4xl font-bold text-green-600">

                                    #{profile.ranking}

                                </h2>

                                <p className="text-slate-500">

                                    Global Rank

                                </p>

                            </div>

                            <div>

                                <h2 className="text-4xl font-bold text-orange-500">

                                    {profile.reputation}

                                </h2>

                                <p className="text-slate-500">

                                    Reputation

                                </p>

                            </div>

                            <div>

                                <h2 className="text-4xl font-bold text-purple-600">

                                    {profile.starRating}

                                </h2>

                                <p className="text-slate-500">

                                    Stars

                                </p>

                            </div>

                        </div>

                        {

                            profile.websites?.length > 0 &&

                            <Link

                                to={profile.websites[0]}

                                target="_blank"

                                className="
                                    inline-block
                                    mt-8
                                    px-6
                                    py-3
                                    rounded-full
                                    bg-sky-500
                                    text-white
                                "

                            >

                                Visit Portfolio

                            </Link>

                        }

                    </div>

                </div>

            </div>

        </motion.div>

    );

}