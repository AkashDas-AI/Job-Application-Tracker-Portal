import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CalendarCheck,
  Award,
  ArrowRight,
  RefreshCw,
  PlusCircle,
  CalendarClock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import EmptyState from '../../../components/common/EmptyState';
import { getDashboardStats } from '../services/dashboardService';

const STATUS_CHART_COLORS = {
  Applied: '#3b82f6',
  'Under Review': '#f59e0b',
  Shortlisted: '#6366f1',
  Interview: '#9333ea',
  Offer: '#10b981',
  Rejected: '#f43f5e',
};

function formatDate(dateValue) {
  if (!dateValue) return '';
  return String(dateValue).split('T')[0];
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats();
      setDashboard(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-rose-200 bg-rose-50 text-center">
        <p className="text-sm font-medium text-rose-700">{error}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={loadStats}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </Card>
    );
  }

  const stats = dashboard?.stats || {
    totalApplications: 0,
    applied: 0,
    underReview: 0,
    shortlisted: 0,
    interview: 0,
    offer: 0,
    rejected: 0,
  };
  const monthlyActivity = dashboard?.monthlyActivity || [];
  const recentApplications = dashboard?.recentApplications || [];
  const upcomingDeadlines = dashboard?.upcomingDeadlines || [];

  const activePipeline =
    stats.applied + stats.underReview + stats.shortlisted + stats.interview;

  const kpiCards = [
    {
      label: 'Total Applications',
      value: stats.totalApplications,
      icon: Briefcase,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Active Pipeline',
      value: activePipeline,
      icon: Clock,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Interviews',
      value: stats.interview,
      icon: CalendarCheck,
      color: 'text-purple-600 bg-purple-50',
    },
    {
      label: 'Offers Received',
      value: stats.offer,
      icon: Award,
      color: 'text-emerald-600 bg-emerald-50',
    },
  ];

  const statusBreakdown = [
    { name: 'Applied', value: stats.applied },
    { name: 'Under Review', value: stats.underReview },
    { name: 'Shortlisted', value: stats.shortlisted },
    { name: 'Interview', value: stats.interview },
    { name: 'Offer', value: stats.offer },
    { name: 'Rejected', value: stats.rejected },
  ];

  const nonZeroStatusData = statusBreakdown.filter((item) => item.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Live analytics from your tracked job applications
          </p>
        </div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          View all applications
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label} className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">{label}</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
            </div>
            <div className={`rounded-xl p-3 ${color}`}>
              <Icon className="h-6 w-6" />
            </div>
          </Card>
        ))}
      </div>

      {/* Reconciled 6-Status Summary Strip */}
      <Card padding="p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {statusBreakdown.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2 text-xs"
            >
              <StatusBadge status={item.name} />
              <span className="font-semibold text-slate-900">{item.value}</span>
            </div>
          ))}
        </div>
      </Card>

      {stats.totalApplications === 0 ? (
        <EmptyState
          title="No analytics data yet"
          description="Add your first job application to see status charts, activity trends, and upcoming deadlines."
          action={
            <Link to="/applications/new">
              <Button>
                <PlusCircle className="h-4 w-4" />
                Add Your First Application
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">Applications by Status</h2>
              <p className="mb-4 text-xs text-slate-500">
                Distribution across active and completed stages
              </p>
              <div className="h-64 w-full">
                {nonZeroStatusData.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">No status data</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {nonZeroStatusData.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={STATUS_CHART_COLORS[entry.name] || '#64748b'}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900">Monthly Activity</h2>
              <p className="mb-4 text-xs text-slate-500">
                Applications submitted by month (UTC)
              </p>
              <div className="h-64 w-full">
                {monthlyActivity.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">
                    No dated applications yet
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyActivity}
                      margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#475569' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          {/* Recent Applications + Upcoming Deadlines */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
              <p className="mb-4 text-xs text-slate-500">Latest tracked opportunities</p>
              <div className="divide-y divide-slate-100">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{app.jobTitle}</p>
                      <p className="truncate text-xs text-slate-500">
                        {app.company}
                        {app.location ? ` · ${app.location}` : ''}
                      </p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
              </div>
              <p className="mb-4 text-xs text-slate-500">
                Open applications with upcoming deadlines (UTC)
              </p>
              {upcomingDeadlines.length === 0 ? (
                <p className="py-6 text-sm text-slate-500">No upcoming deadlines scheduled.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {upcomingDeadlines.map((app) => (
                    <div
                      key={app.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">{app.jobTitle}</p>
                        <p className="truncate text-xs text-slate-500">{app.company}</p>
                      </div>
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
                        {formatDate(app.deadline)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
