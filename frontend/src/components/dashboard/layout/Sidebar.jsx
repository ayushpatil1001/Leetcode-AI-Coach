export default function Sidebar({ children }) {
  return (
    <aside className="lg:sticky lg:top-28 flex flex-col gap-6 sm:gap-7 min-w-0">
      {children}
    </aside>
  );
}
