export default function AnalyticsGrid({ children }) {
  return (
    <div className="grid xl:grid-cols-2 gap-6 sm:gap-7 items-stretch">
      {children}
    </div>
  );
}
