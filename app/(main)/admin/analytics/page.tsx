'use client';

import * as React from 'react';
import { format, subDays } from 'date-fns';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Users,
  FileText,
  MessageCircle,
  Heart,
  Activity,
  ShieldBan,
  TrendingUp,
  Brain,
  Tag,
  AlertTriangle,
  BarChart3,
  ArrowLeft,
  CalendarDays,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useAnalyticsOverview,
  useAnalyticsEngagement,
  useAnalyticsAIUsage,
  useAnalyticsContent,
  useAnalyticsModeration,
} from '@/lib/hooks/useAdmin';
import type { DateRangeQueryDto } from '@/lib/types/admin';
import { routes } from '@/config/routes';
import Link from 'next/link';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

// --- Color palette ---
const COLORS = {
  purple: 'oklch(0.55 0.25 295)',
  purpleLight: 'oklch(0.55 0.25 295 / 0.15)',
  amber: 'oklch(0.88 0.15 85)',
  amberLight: 'oklch(0.88 0.15 85 / 0.15)',
  teal: 'oklch(0.6 0.118 184.704)',
  tealLight: 'oklch(0.6 0.118 184.704 / 0.15)',
  rose: 'oklch(0.577 0.245 27.325)',
  roseLight: 'oklch(0.577 0.245 27.325 / 0.15)',
  slate: 'oklch(0.398 0.07 227.392)',
  slateLight: 'oklch(0.398 0.07 227.392 / 0.15)',
  orange: 'oklch(0.646 0.222 41.116)',
  orangeLight: 'oklch(0.646 0.222 41.116 / 0.15)',
  gold: 'oklch(0.828 0.189 84.429)',
};

const DOUGHNUT_PALETTE = [COLORS.purple, COLORS.teal, COLORS.amber, COLORS.rose, COLORS.slate, COLORS.orange, COLORS.gold];

const DATE_PRESETS = [
  { label: '7 days', days: 7 },
  { label: '14 days', days: 14 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
] as const;

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(0,0,0,0.8)',
      titleFont: { size: 12 },
      bodyFont: { size: 11 },
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { size: 10 }, maxRotation: 0 },
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(0,0,0,0.04)' },
      ticks: { font: { size: 10 } },
    },
  },
} as const;

// --- Shared UI ---

function StatCard({
  icon: Icon,
  label,
  value,
  subtitle,
  accent = 'purple',
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  subtitle?: string;
  accent?: 'purple' | 'teal' | 'amber' | 'rose' | 'slate';
}) {
  const accentColors = {
    purple: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    teal: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    rose: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    slate: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-300',
  };

  return (
    <div className='rounded-xl border bg-card p-4 flex items-start gap-3 transition-shadow hover:shadow-md'>
      <div className={cn('rounded-lg p-2.5 shrink-0', accentColors[accent])}>
        <Icon className='size-4' />
      </div>
      <div className='min-w-0'>
        <p className='text-xs text-muted-foreground truncate'>{label}</p>
        <p className='text-xl font-bold tracking-tight mt-0.5'>{typeof value === 'number' ? value.toLocaleString() : value}</p>
        {subtitle && <p className='text-xs text-muted-foreground mt-0.5'>{subtitle}</p>}
      </div>
    </div>
  );
}

function SectionHeader({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
  return (
    <div className='flex items-center gap-3 mb-4'>
      <div className='rounded-lg bg-primary/10 p-2'>
        <Icon className='size-5 text-primary' />
      </div>
      <div>
        <h2 className='text-lg font-semibold'>{title}</h2>
        <p className='text-xs text-muted-foreground'>{description}</p>
      </div>
    </div>
  );
}

function ChartCard({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('rounded-xl border bg-card p-4', className)}>
      {title && <p className='text-sm font-medium mb-3'>{title}</p>}
      {children}
    </div>
  );
}

function formatShortDate(dateStr: string) {
  try {
    return format(new Date(dateStr), 'MMM d');
  } catch {
    return dateStr;
  }
}

// --- Sections ---

function OverviewSection({ params }: { params?: DateRangeQueryDto }) {
  const { data, isLoading, isError } = useAnalyticsOverview(params);

  if (isLoading) {
    return (
      <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className='h-20 rounded-xl' />
        ))}
      </div>
    );
  }
  if (isError || !data) return <p className='text-sm text-destructive'>Failed to load overview.</p>;

  return (
    <div>
      <SectionHeader icon={BarChart3} title='Overview' description='Platform-wide summary metrics' />
      <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'>
        <StatCard icon={Users} label='Total Users' value={data.totalUsers} subtitle={`+${data.newUsers} new`} accent='purple' />
        <StatCard icon={FileText} label='Total Stitches' value={data.totalStitches} subtitle={`+${data.newStitches} new`} accent='teal' />
        <StatCard icon={MessageCircle} label='Total Comments' value={data.totalComments} subtitle={`+${data.newComments} new`} accent='amber' />
        <StatCard icon={Heart} label='Total Reactions' value={data.totalReactions} subtitle={`+${data.newReactions} new`} accent='rose' />
        <StatCard icon={Activity} label='Active Users' value={data.activeUsers} accent='teal' />
        <StatCard icon={ShieldBan} label='Banned Users' value={data.bannedUsers} accent='rose' />
        <StatCard icon={ShieldBan} label='Banned Stitches' value={data.bannedStitches} accent='slate' />
      </div>
    </div>
  );
}

function EngagementSection({ params }: { params?: DateRangeQueryDto }) {
  const { data, isLoading, isError } = useAnalyticsEngagement(params);

  if (isLoading) return <Skeleton className='h-80 rounded-xl' />;
  if (isError || !data) return <p className='text-sm text-destructive'>Failed to load engagement.</p>;

  const labels = data.daily.map((d) => formatShortDate(d.date));

  const lineData = {
    labels,
    datasets: [
      {
        label: 'Stitches',
        data: data.daily.map((d) => d.stitches),
        borderColor: COLORS.purple,
        backgroundColor: COLORS.purpleLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Comments',
        data: data.daily.map((d) => d.comments),
        borderColor: COLORS.teal,
        backgroundColor: COLORS.tealLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Upvotes',
        data: data.daily.map((d) => d.upvotes),
        borderColor: COLORS.amber,
        backgroundColor: COLORS.amberLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Downvotes',
        data: data.daily.map((d) => d.downvotes),
        borderColor: COLORS.rose,
        backgroundColor: COLORS.roseLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  return (
    <div>
      <SectionHeader icon={TrendingUp} title='Engagement' description='Daily activity trends and top stitches' />
      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
        <ChartCard title='Daily Activity' className='lg:col-span-2'>
          <div className='h-64'>
            <Line
              data={lineData}
              options={{
                ...chartDefaults,
                plugins: {
                  ...chartDefaults.plugins,
                  legend: { display: true, position: 'top' as const, labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 6, font: { size: 11 } } },
                },
              }}
            />
          </div>
        </ChartCard>

        <ChartCard title='Top Stitches'>
          {data.topStitches.length === 0 ? (
            <p className='text-sm text-muted-foreground text-center py-8'>No stitches in this period</p>
          ) : (
            <div className='space-y-3'>
              {data.topStitches.map((stitch, i) => (
                <div key={stitch.id} className='flex items-start gap-2.5'>
                  <span className='text-xs font-bold text-muted-foreground mt-0.5 w-4 shrink-0'>#{i + 1}</span>
                  <div className='min-w-0 flex-1'>
                    <p className='text-sm font-medium truncate'>{stitch.title}</p>
                    <p className='text-xs text-muted-foreground'>@{stitch.authorUsername}</p>
                    <div className='flex gap-3 mt-1 text-xs text-muted-foreground'>
                      <span>▲ {stitch.upvoteCount}</span>
                      <span>▼ {stitch.downvoteCount}</span>
                      <span>💬 {stitch.commentCount}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

function AIUsageSection({ params }: { params?: DateRangeQueryDto }) {
  const { data, isLoading, isError } = useAnalyticsAIUsage(params);

  if (isLoading) return <Skeleton className='h-80 rounded-xl' />;
  if (isError || !data) return <p className='text-sm text-destructive'>Failed to load AI usage.</p>;

  const allDates = Array.from(
    new Set([...data.stylist.dailyChats.map((d) => d.date), ...data.facialAnalysis.dailyAnalyses.map((d) => d.date)]),
  ).sort();
  const chatMap = Object.fromEntries(data.stylist.dailyChats.map((d) => [d.date, d.count]));
  const analysisMap = Object.fromEntries(data.facialAnalysis.dailyAnalyses.map((d) => [d.date, d.count]));

  const lineData = {
    labels: allDates.map(formatShortDate),
    datasets: [
      {
        label: 'Stylist Chats',
        data: allDates.map((d) => chatMap[d] || 0),
        borderColor: COLORS.purple,
        backgroundColor: COLORS.purpleLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Facial Analyses',
        data: allDates.map((d) => analysisMap[d] || 0),
        borderColor: COLORS.teal,
        backgroundColor: COLORS.tealLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  const undertoneData = {
    labels: Object.keys(data.facialAnalysis.profileDistribution.byUndertone),
    datasets: [
      {
        data: Object.values(data.facialAnalysis.profileDistribution.byUndertone),
        backgroundColor: [COLORS.amber, COLORS.teal, COLORS.slate],
        borderWidth: 0,
      },
    ],
  };

  const seasonData = {
    labels: Object.keys(data.facialAnalysis.profileDistribution.bySeason),
    datasets: [
      {
        data: Object.values(data.facialAnalysis.profileDistribution.bySeason),
        backgroundColor: [COLORS.rose, COLORS.teal, COLORS.orange, COLORS.slate],
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 6, font: { size: 11 }, padding: 12 } },
      tooltip: chartDefaults.plugins.tooltip,
    },
    cutout: '65%',
  };

  return (
    <div>
      <SectionHeader icon={Brain} title='AI Usage' description='Stylist chat and facial analysis metrics' />

      <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-4'>
        <StatCard icon={MessageCircle} label='Total Chats' value={data.stylist.totalChats} accent='purple' />
        <StatCard icon={FileText} label='Total Messages' value={data.stylist.totalMessages} accent='teal' />
        <StatCard icon={Users} label='Stylist Users' value={data.stylist.uniqueUsers} accent='amber' />
        <StatCard icon={Activity} label='Total Analyses' value={data.facialAnalysis.totalAnalyses} subtitle={`${data.facialAnalysis.uniqueUsers} users`} accent='rose' />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-3 gap-4'>
        <ChartCard title='Daily AI Activity' className='lg:col-span-1'>
          <div className='h-52'>
            <Line
              data={lineData}
              options={{
                ...chartDefaults,
                plugins: {
                  ...chartDefaults.plugins,
                  legend: { display: true, position: 'top' as const, labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 6, font: { size: 10 } } },
                },
              }}
            />
          </div>
        </ChartCard>
        <ChartCard title='Undertone Distribution'>
          <div className='h-52'>
            <Doughnut data={undertoneData} options={doughnutOptions} />
          </div>
        </ChartCard>
        <ChartCard title='Season Distribution'>
          <div className='h-52'>
            <Doughnut data={seasonData} options={doughnutOptions} />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function ContentSection({ params }: { params?: DateRangeQueryDto }) {
  const { data, isLoading, isError } = useAnalyticsContent(params);

  if (isLoading) return <Skeleton className='h-80 rounded-xl' />;
  if (isError || !data) return <p className='text-sm text-destructive'>Failed to load content analytics.</p>;

  const compositionData = {
    labels: ['Published', 'Drafts'],
    datasets: [
      {
        data: [data.totalPublished, data.totalDrafts],
        backgroundColor: [COLORS.purple, COLORS.slate],
        borderWidth: 0,
      },
    ],
  };

  const imageData = {
    labels: ['With Images', 'Text Only'],
    datasets: [
      {
        data: [data.withImages, data.withoutImages],
        backgroundColor: [COLORS.teal, COLORS.amber],
        borderWidth: 0,
      },
    ],
  };

  const tagBarData = {
    labels: data.topTags.slice(0, 8).map((t) => t.name),
    datasets: [
      {
        data: data.topTags.slice(0, 8).map((t) => t.useCount),
        backgroundColor: data.topTags.slice(0, 8).map((_, i) => DOUGHNUT_PALETTE[i % DOUGHNUT_PALETTE.length]),
        borderRadius: 6,
        barThickness: 20,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 6, font: { size: 11 }, padding: 12 } },
      tooltip: chartDefaults.plugins.tooltip,
    },
    cutout: '65%',
  };

  return (
    <div>
      <SectionHeader icon={Tag} title='Content' description='Content breakdown and trending tags' />

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4'>
        <ChartCard title='Composition'>
          <div className='h-44'>
            <Doughnut data={compositionData} options={doughnutOptions} />
          </div>
        </ChartCard>
        <ChartCard title='Media Type'>
          <div className='h-44'>
            <Doughnut data={imageData} options={doughnutOptions} />
          </div>
        </ChartCard>
        <ChartCard title='Avg. Engagement' className='flex flex-col justify-center'>
          <div className='space-y-3 mt-2'>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-muted-foreground'>Avg Upvotes</span>
              <span className='text-lg font-bold'>{data.avgEngagement.avgUpvotes.toFixed(1)}</span>
            </div>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-muted-foreground'>Avg Downvotes</span>
              <span className='text-lg font-bold'>{data.avgEngagement.avgDownvotes.toFixed(1)}</span>
            </div>
            <div className='flex justify-between items-center'>
              <span className='text-sm text-muted-foreground'>Avg Comments</span>
              <span className='text-lg font-bold'>{data.avgEngagement.avgComments.toFixed(1)}</span>
            </div>
          </div>
        </ChartCard>
        <ChartCard title='Top Tags'>
          <div className='h-44'>
            <Bar
              data={tagBarData}
              options={{
                ...chartDefaults,
                indexAxis: 'y' as const,
                scales: {
                  ...chartDefaults.scales,
                  x: { ...chartDefaults.scales.x, grid: { color: 'rgba(0,0,0,0.04)' } },
                  y: { ...chartDefaults.scales.y, grid: { display: false } },
                },
              }}
            />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function ModerationSection({ params }: { params?: DateRangeQueryDto }) {
  const { data, isLoading, isError } = useAnalyticsModeration(params);

  if (isLoading) return <Skeleton className='h-80 rounded-xl' />;
  if (isError || !data) return <p className='text-sm text-destructive'>Failed to load moderation analytics.</p>;

  const dailyReportsData = {
    labels: data.reports.dailyReports.map((d) => formatShortDate(d.date)),
    datasets: [
      {
        label: 'Reports',
        data: data.reports.dailyReports.map((d) => d.count),
        borderColor: COLORS.rose,
        backgroundColor: COLORS.roseLight,
        fill: true,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  const reasonData = {
    labels: Object.keys(data.reports.byReason).map((r) => r.replace(/_/g, ' ')),
    datasets: [
      {
        data: Object.values(data.reports.byReason),
        backgroundColor: Object.keys(data.reports.byReason).map((_, i) => DOUGHNUT_PALETTE[i % DOUGHNUT_PALETTE.length]),
        borderWidth: 0,
      },
    ],
  };

  const reportStatusData = {
    labels: Object.keys(data.reports.byStatus),
    datasets: [
      {
        data: Object.values(data.reports.byStatus),
        backgroundColor: [COLORS.amber, COLORS.teal, COLORS.purple, COLORS.slate],
        borderWidth: 0,
      },
    ],
  };

  const supportCategoryData = {
    labels: Object.keys(data.support.byCategory),
    datasets: [
      {
        data: Object.values(data.support.byCategory),
        backgroundColor: Object.keys(data.support.byCategory).map((_, i) => DOUGHNUT_PALETTE[i % DOUGHNUT_PALETTE.length]),
        borderWidth: 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' as const, labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 6, font: { size: 10 }, padding: 8 } },
      tooltip: chartDefaults.plugins.tooltip,
    },
    cutout: '60%',
  };

  return (
    <div>
      <SectionHeader icon={AlertTriangle} title='Moderation' description='Reports, bans, and support workload' />

      <div className='grid grid-cols-2 md:grid-cols-4 gap-3 mb-4'>
        <StatCard icon={AlertTriangle} label='Total Reports' value={data.reports.total} accent='rose' />
        <StatCard icon={ShieldBan} label='Users Banned' value={data.bans.usersBanned} accent='slate' />
        <StatCard icon={ShieldBan} label='Stitches Banned' value={data.bans.stitchesBanned} accent='amber' />
        <StatCard icon={MessageCircle} label='Support Inquiries' value={data.support.total} accent='teal' />
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4'>
        <ChartCard title='Daily Reports'>
          <div className='h-52'>
            <Line data={dailyReportsData} options={chartDefaults} />
          </div>
        </ChartCard>
        <ChartCard title='Reports by Reason'>
          <div className='h-52'>
            <Doughnut data={reasonData} options={doughnutOptions} />
          </div>
        </ChartCard>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        <ChartCard title='Report Status'>
          <div className='h-48'>
            <Doughnut data={reportStatusData} options={doughnutOptions} />
          </div>
        </ChartCard>
        <ChartCard title='Support by Category'>
          <div className='h-48'>
            <Doughnut data={supportCategoryData} options={doughnutOptions} />
          </div>
        </ChartCard>
        <ChartCard title='Support Status'>
          <div className='h-48'>
            <Doughnut
              data={{
                labels: Object.keys(data.support.byStatus),
                datasets: [
                  {
                    data: Object.values(data.support.byStatus),
                    backgroundColor: [COLORS.amber, COLORS.purple, COLORS.teal, COLORS.slate],
                    borderWidth: 0,
                  },
                ],
              }}
              options={doughnutOptions}
            />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

// --- Main Page ---

export default function AdminAnalyticsPage() {
  const [activeDays, setActiveDays] = React.useState(30);
  const [customStart, setCustomStart] = React.useState('');
  const [customEnd, setCustomEnd] = React.useState('');
  const [useCustom, setUseCustom] = React.useState(false);

  const params: DateRangeQueryDto = React.useMemo(() => {
    if (useCustom && customStart) {
      return {
        startDate: new Date(customStart).toISOString(),
        ...(customEnd ? { endDate: new Date(customEnd).toISOString() } : {}),
      };
    }
    return { startDate: subDays(new Date(), activeDays).toISOString() };
  }, [activeDays, customStart, customEnd, useCustom]);

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-6xl space-y-8'>
        {/* Header */}
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <div className='flex items-center gap-3'>
            <Link href={routes.admin}>
              <Button variant='outline' size='icon' className='shrink-0'>
                <ArrowLeft className='size-4' />
              </Button>
            </Link>
            <div>
              <h1 className='text-2xl font-bold'>Analytics</h1>
              <p className='text-sm text-muted-foreground'>Platform metrics and insights</p>
            </div>
          </div>

          {/* Date controls */}
          <div className='flex flex-wrap items-center gap-2'>
            {DATE_PRESETS.map((preset) => (
              <Button
                key={preset.days}
                variant={!useCustom && activeDays === preset.days ? 'default' : 'outline'}
                size='sm'
                onClick={() => {
                  setUseCustom(false);
                  setActiveDays(preset.days);
                }}
              >
                {preset.label}
              </Button>
            ))}
            <div className='flex items-center gap-1.5 ml-1'>
              <CalendarDays className='size-4 text-muted-foreground' />
              <input
                type='date'
                value={customStart}
                onChange={(e) => {
                  setCustomStart(e.target.value);
                  setUseCustom(true);
                }}
                className='h-8 rounded-md border bg-background px-2 text-xs'
              />
              <span className='text-xs text-muted-foreground'>to</span>
              <input
                type='date'
                value={customEnd}
                onChange={(e) => {
                  setCustomEnd(e.target.value);
                  setUseCustom(true);
                }}
                className='h-8 rounded-md border bg-background px-2 text-xs'
              />
            </div>
          </div>
        </div>

        {/* Sections */}
        <OverviewSection params={params} />
        <EngagementSection params={params} />
        <AIUsageSection params={params} />
        <ContentSection params={params} />
        <ModerationSection params={params} />
      </div>
    </div>
  );
}
