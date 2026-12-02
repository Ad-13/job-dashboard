import { useSuspenseQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { applicationsQuery, useApplicationRepository } from '@/entities/application';
import { useVacancyRepository, vacanciesQuery } from '@/entities/vacancy';
import { PageHeader, Panel, Stat, StatStrip } from '@/shared/ui';
import styles from './AnalyticsPage.module.css';
import { activeApplications, buildAnalytics } from './model/analytics';

// Charts take colours from the theme tokens, so they follow light/dark and future skins.
const AXIS = { fill: 'var(--color-text-muted)', fontSize: 12 };
const TOOLTIP = {
  contentStyle: {
    background: 'var(--color-surface)',
    border: '1px solid var(--color-line-strong)',
    borderRadius: 8,
    fontSize: 13,
  },
  labelStyle: { color: 'var(--color-text)' },
  cursor: { fill: 'var(--color-surface-raised)' },
};
const shortDate = (iso: string) =>
  new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(
    new Date(`${iso}T00:00:00`),
  );

export function AnalyticsPage() {
  const { data: vacancies } = useSuspenseQuery(vacanciesQuery(useVacancyRepository()));
  const { data: applications } = useSuspenseQuery(applicationsQuery(useApplicationRepository()));
  const analytics = buildAnalytics(vacancies.items, applications.items);

  return (
    <div className={styles.page}>
      <PageHeader
        title="Analytics"
        lede="How the search is going, from both tabs of the tracker."
      />

      <StatStrip>
        <Stat label="Vacancies found" value={vacancies.items.length} />
        <Stat label="Applications" value={applications.items.length} />
        <Stat label="Active applications" value={activeApplications(applications.items).length} />
        <Stat
          label="Reply rate"
          value={analytics.replyRate === null ? 'n/a' : `${Math.round(analytics.replyRate * 100)}%`}
          hint="interviews, offers and rejections"
        />
      </StatStrip>

      <div className={styles.grid}>
        <Panel title="Funnel">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics.funnel} layout="vertical" margin={{ left: 8, right: 24 }}>
              <CartesianGrid horizontal={false} stroke="var(--color-line)" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={AXIS}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="stage"
                width={80}
                tick={AXIS}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...TOOLTIP} />
              <Bar
                dataKey="count"
                name="Count"
                fill="var(--color-accent)"
                radius={[0, 4, 4, 0]}
                barSize={18}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Per week">
          {analytics.weekly.length === 0 ? (
            <p className={styles.empty}>No dated activity yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.weekly} margin={{ right: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--color-line)" />
                <XAxis
                  dataKey="week"
                  tickFormatter={shortDate}
                  tick={AXIS}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  width={28}
                  tick={AXIS}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...TOOLTIP} labelFormatter={(w) => `Week of ${shortDate(String(w))}`} />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => (
                    <span style={{ color: 'var(--color-text-muted)' }}>{value}</span>
                  )}
                />
                <Bar
                  dataKey="found"
                  name="Found"
                  fill="var(--chart-2, var(--color-text-muted))"
                  fillOpacity={0.45}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="applied"
                  name="Applied"
                  fill="var(--color-accent)"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel title="Why it ended">
          {analytics.byReason.length === 0 ? (
            <p className={styles.empty}>
              No ended applications yet. Pick a reason next to Rejected, No answer or Withdrawn.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.byReason} layout="vertical" margin={{ left: 8, right: 24 }}>
                <CartesianGrid horizontal={false} stroke="var(--color-line)" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={AXIS}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="reason"
                  width={120}
                  tick={AXIS}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip {...TOOLTIP} />
                <Bar
                  dataKey="count"
                  name="Applications"
                  fill="var(--color-danger, var(--color-accent))"
                  fillOpacity={0.7}
                  radius={[0, 4, 4, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>

        <Panel title="Vacancies by tier">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.byTier}>
              <CartesianGrid vertical={false} stroke="var(--color-line)" />
              <XAxis dataKey="tier" tick={AXIS} axisLine={false} tickLine={false} />
              <YAxis
                allowDecimals={false}
                width={28}
                tick={AXIS}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...TOOLTIP} />
              <Bar
                dataKey="count"
                name="Vacancies"
                fill="var(--chart-3, var(--color-success))"
                radius={[4, 4, 0, 0]}
                barSize={36}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Vacancies by source">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.bySource} layout="vertical" margin={{ left: 8, right: 24 }}>
              <CartesianGrid horizontal={false} stroke="var(--color-line)" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={AXIS}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="source"
                width={120}
                tick={AXIS}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...TOOLTIP} />
              <Bar
                dataKey="count"
                name="Vacancies"
                fill="var(--color-accent)"
                radius={[0, 4, 4, 0]}
                barSize={14}
              />
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>
    </div>
  );
}
