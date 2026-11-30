import { NavLink, Outlet } from 'react-router';

const NAV_ITEMS = [
  { to: '/', label: 'Today', end: true },
  { to: '/vacancies', label: 'Vacancies' },
  { to: '/applications', label: 'Applications' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/agents', label: 'Agents' },
  { to: '/settings', label: 'Settings' },
] as const;

/** Persistent frame: navigation rail + the current page. Visual design lands with the design system. */
export function AppShell() {
  return (
    <div>
      <nav aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={'end' in item ? item.end : false}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
