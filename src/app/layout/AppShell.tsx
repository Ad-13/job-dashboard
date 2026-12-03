import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  ExternalLink,
  Globe,
  MessagesSquare,
  Network,
  RefreshCw,
  ScrollText,
  Settings,
  Sheet,
  Sun,
  Table2,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { useVacancyRepository, vacanciesQuery } from '@/entities/vacancy';
import { AppearanceToggle } from '@/features/appearance/AppearanceToggle';
import { useRefreshData } from '@/features/refresh-data/useRefreshData';
import { SHEET_URL } from '@/shared/config/sheet';
import { cx } from '@/shared/lib/cx';
import { DocumentReader } from '@/widgets/document-reader/DocumentReader';
import { VacancyQuickView } from '@/widgets/vacancy-quick-view/VacancyQuickView';
import styles from './AppShell.module.css';

const NAV_ITEMS = [
  { to: '/', label: 'Today', icon: Sun, end: true },
  { to: '/vacancies', label: 'Vacancies', icon: ScrollText },
  { to: '/applications', label: 'Applications', icon: BriefcaseBusiness },
  { to: '/prep', label: 'Prep', icon: MessagesSquare },
  { to: '/sheet', label: 'Sheet', icon: Table2 },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/agents', label: 'Agents', icon: Network },
  { to: '/sources', label: 'Sources', icon: Globe },
  { to: '/guide', label: 'How it works', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const;

/** Persistent frame: navigation rail + the current page. */
export function AppShell() {
  // Not suspense: the rail must render even while vacancies are still loading.
  const { data } = useQuery(vacanciesQuery(useVacancyRepository()));
  const newCount = data?.items.filter((v) => v.status === 'new').length ?? 0;
  const { isRefreshing, refresh } = useRefreshData();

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
          <div className={styles.tools}>
            <button
              type="button"
              className={styles.navItem}
              onClick={refresh}
              disabled={isRefreshing}
              title="Re-read the Google Sheet"
            >
              <RefreshCw
                size={17}
                strokeWidth={1.8}
                aria-hidden
                className={cx(isRefreshing && styles.spinning)}
              />
              {isRefreshing ? 'Refreshing…' : 'Refresh'}
            </button>
            <a
              className={styles.navItem}
              href={SHEET_URL}
              target="_blank"
              rel="noreferrer noopener"
            >
              <Sheet size={17} strokeWidth={1.8} aria-hidden />
              Open sheet
              <ExternalLink size={13} aria-hidden className={styles.trailing} />
            </a>
          </div>
          <AppearanceToggle />
        </div>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
      <VacancyQuickView />
      <DocumentReader />
    </div>
  );
}
