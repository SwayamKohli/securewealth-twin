/**
 * Sidebar.jsx
 *
 * The full sidebar logic (desktop fixed panel + mobile animated drawer)
 * is co-located inside Layout.jsx for this design, because the mobile
 * overlay state and the sidebar content share a single layout context.
 *
 * This file is kept for backward-compatibility in case any other file
 * imports <Sidebar /> directly. It renders nothing on its own — the
 * Layout component manages sidebar rendering internally.
 *
 * If you need to import just the sidebar content for a standalone view,
 * extract <SidebarContent /> from Layout.jsx into a shared module.
 */

const Sidebar = () => null;

export default Sidebar;