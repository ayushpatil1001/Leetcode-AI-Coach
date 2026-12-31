export default function Sidebar({ children }) {
  return (
    <aside className="order-2 lg:order-1 lg:sticky lg:top-28 flex flex-col gap-5 sm:gap-7 min-w-0">
      {children}
    </aside>
  );
}
