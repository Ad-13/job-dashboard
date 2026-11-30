import { useQuery } from '@tanstack/react-query';
import { BarChart3, BriefcaseBusiness, Network, ScrollText, Settings, Sun } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useVacancyRepository, vacanciesQuery } from '@/entities/vacancy';
import { AppearanceToggle } from '@/features/appearance/AppearanceToggle';
import { VacancyQuickView } from '@/widgets/vacancy-quick-view/VacancyQuickView';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: Sun, end: true },
  { to: '/vacancies', label: 'Vacancies', icon: ScrollText },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/agents', label: 'Agents', icon: Network },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const;

/** Persistent frame: navigation rail + the current page. */
export function AppShell() {
  // Not suspense: the rail must render even while vacancies are still loading.
  const { data } = useQuery(vacanciesQuery(useVacancyRepository()));
  const newCount = data?.items.filter((v) => v.status === 'new').length ?? 0;

  return (
    <div className={styles.app}>
      <aside className={styles.rail}>
        <div className={styles.brand}>
          Job Dashboard
          <small>Andrew Krupin</small>
        </div>
        <nav aria-label="Main" className={styles.nav}>
          {NAV_ITEMS.map(({ to, label, icon: Icon, ...rest }) => (
            <NavLink key={to} to={to} end={'end' in rest} className={styles.navItem}>
              <Icon size={17} strokeWidth={1.8} aria-hidden />
              {label}
              {to === '/vacancies' && newCount > 0 && (
                <span className={styles.count}>{newCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className={styles.footer}>
          <AppearanceToggle />
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
      <VacancyQuickView />
    </div>
  );
}
