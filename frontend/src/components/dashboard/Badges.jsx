export default function Badges({ dashboard }) {

    const badges =
        dashboard.badges.matchedUser.badges;

    if (!badges.length) {

        return (

            <div className="bg-white rounded-3xl shadow-xl p-8 mt-10">

                <h2 className="text-3xl font-bold">

                    Badges

                </h2>

                <p className="mt-6 text-slate-500">

                    No badges earned yet.

                </p>

            </div>

        );

    }

    return (

        <div className="bg-white rounded-3xl shadow-xl p-8 mt-10">

            <h2 className="text-3xl font-bold mb-8">

                Badges

            </h2>

            <div className="grid grid-cols-4 gap-6">

                {badges.map((badge)=>(

                    <div

                        key={badge.id}

                        className="
                            flex
                            flex-col
                            items-center
                            text-center
                        "

                    >

                        <img

                            src={badge.icon}

                            className="w-20"

                            alt={badge.displayName}

                        />

                        <p className="mt-3 font-semibold">

                            {badge.displayName}

                        </p>

                    </div>

                ))}

            </div>

        </div>

    );

}