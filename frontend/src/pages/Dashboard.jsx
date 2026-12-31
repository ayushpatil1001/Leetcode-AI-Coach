import { useEffect, useState } from "react";
import api from "../services/api";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { getDashboard } from "../services/dashboardService";

import DashboardLayout from "../components/dashboard/layout/DashboardLayout";
import Sidebar from "../components/dashboard/layout/Sidebar";
import Content from "../components/dashboard/layout/Content";
import AnalyticsGrid from "../components/dashboard/layout/AnalyticsGrid";
import ProfileCard from "../components/dashboard/profile/ProfileCard";
import RankCard from "../components/dashboard/profile/RankCard";
import BadgeCard from "../components/dashboard/profile/BadgeCard";
import QuickLinks from "../components/dashboard/profile/QuickLinks";
import WelcomeCard from "../components/dashboard/header/WelcomeCard";

import StatsCards from "../components/dashboard/cards/StatsCards";
import AIInsights from "../components/dashboard/cards/AIInsights";

import SolvedChart from "../components/dashboard/charts/SolvedChart";
import ContributionHeatmap from "../components/dashboard/charts/Heatmap";
import TopicStats from "../components/dashboard/charts/TopicStats";
import LanguageStats from "../components/dashboard/charts/LanguageStats";
import ContestChart from "../components/dashboard/charts/ContestChart";

import RecentActivity from "../components/dashboard/RecentActivity";
import AnimatedCard from "../components/dashboard/animations/AnimatedCard";
import DashboardMotion from "../components/dashboard/animations/DashboardMotion";

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboard();
    } else {
      setLoading(false);
    }
  }, [user]);

  async function loadDashboard() {
    try {
      const profileRes = await api.get(`/api/profile/${user.id}`);
      const profile = profileRes.data;

      if (!profile.leetcode_username || profile.leetcode_username.trim() === "") {
        setDashboard(null);
        return;
      }

      const data = await getDashboard(profile.leetcode_username.trim());
      setDashboard(data);
    } catch (err) {
      console.error(err);
      setDashboard(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/40">
        <Navbar />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-28 pb-20">
          <div className="grid lg:grid-cols-[310px_minmax(0,1fr)] gap-6 animate-pulse">
            <div className="space-y-6">
              <div className="h-72 rounded-3xl bg-white" />
              <div className="h-44 rounded-3xl bg-white" />
              <div className="h-48 rounded-3xl bg-white" />
            </div>
            <div className="space-y-6">
              <div className="h-36 rounded-3xl bg-white" />
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-24 rounded-3xl bg-white" />
                ))}
              </div>
              <div className="h-56 rounded-3xl bg-white" />
              <div className="h-52 rounded-3xl bg-white" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-indigo-50">
        <Navbar />
        <div className="min-h-screen flex items-center justify-center px-4 sm:px-6 pt-28 pb-12">
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-10 max-w-lg w-full text-center">
            <div className="text-5xl sm:text-6xl">🚀</div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-4 sm:mt-5">
              Connect Your LeetCode Account
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-500 leading-relaxed">
              Add your LeetCode username in your profile to unlock your full
              analytics dashboard.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left text-sm text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>✅ 365-Day Heatmap</div>
              <div>✅ Solved Analytics</div>
              <div>✅ Top Topics</div>
              <div>✅ Languages</div>
              <div>✅ Contest Rating</div>
              <div>✅ Badges</div>
              <div>✅ Recent Activity</div>
              <div>✅ Insights</div>
            </div>
            <button
              onClick={() => navigate("/profile")}
              className="mt-8 w-full py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold shadow-md transition cursor-pointer"
            >
              Link LeetCode in Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/40 to-indigo-50/40">
      <Navbar />

      <div className="fixed top-0 left-0 w-[500px] h-[500px] rounded-full bg-sky-300/15 blur-[150px] pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] rounded-full bg-violet-300/15 blur-[180px] pointer-events-none" />

      <DashboardLayout
        sidebar={
          <Sidebar>
            <ProfileCard dashboard={dashboard} />
            <RankCard dashboard={dashboard} />
            <BadgeCard dashboard={dashboard} />
            <QuickLinks />
          </Sidebar>
        }
      >
        <Content>
          <DashboardMotion>
            <WelcomeCard dashboard={dashboard} />

            <AnimatedCard delay={0.05}>
              <StatsCards dashboard={dashboard} />
            </AnimatedCard>

            <AnimatedCard delay={0.1}>
              <SolvedChart dashboard={dashboard} />
            </AnimatedCard>

            <AnimatedCard delay={0.15}>
              <ContributionHeatmap dashboard={dashboard} />
            </AnimatedCard>

            <AnimatedCard delay={0.2}>
              <AnalyticsGrid>
                <TopicStats dashboard={dashboard} />
                <LanguageStats dashboard={dashboard} />
              </AnalyticsGrid>
            </AnimatedCard>

            <AnimatedCard delay={0.25}>
              <ContestChart dashboard={dashboard} />
            </AnimatedCard>

            <AnimatedCard delay={0.3}>
              <AnalyticsGrid>
                <RecentActivity dashboard={dashboard} />
                <AIInsights dashboard={dashboard} />
              </AnalyticsGrid>
            </AnimatedCard>
          </DashboardMotion>
        </Content>
      </DashboardLayout>
    </div>
  );
}
