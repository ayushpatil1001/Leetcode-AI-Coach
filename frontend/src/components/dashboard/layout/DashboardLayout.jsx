export default function DashboardLayout({ sidebar, children }) {
  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-16 sm:pb-20">
      <div className="grid lg:grid-cols-[310px_minmax(0,1fr)] gap-5 sm:gap-7 items-start">
        {sidebar}
        <div className="min-w-0 order-1 lg:order-2">{children}</div>
      </div>
    </div>
  );
}
