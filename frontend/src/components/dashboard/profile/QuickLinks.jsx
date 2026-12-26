import { User, Trophy, Brain, BookOpen } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

export default function QuickLinks() {
  const location = useLocation();
  const links = [
    { icon: User, text: "Profile", path: "/profile" },
    { icon: Brain, text: "AI Coach", path: "/coach" },
    { icon: BookOpen, text: "Roadmap", path: "/roadmap" },
    { icon: Trophy, text: "Dashboard", path: "/dashboard" },
  ];

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6">
      <h2 className="text-lg font-bold text-slate-900 mb-4">Quick Links</h2>

      <div className="space-y-1.5">
        {links.map(({ icon: Icon, text, path }) => {
          const active = location.pathname === path;
          return (
            <Link
              key={text}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
                active
                  ? "bg-sky-50 text-sky-600 border border-sky-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              {text}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
