import { SidebarContent } from "./sidebar-content";

/** Fixed sidebar shown on large screens. */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r bg-sidebar lg:block">
      <SidebarContent />
    </aside>
  );
}
