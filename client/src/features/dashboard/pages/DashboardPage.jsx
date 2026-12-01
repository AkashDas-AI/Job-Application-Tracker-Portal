import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CalendarCheck,
  Award,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import Card from '../../../components/ui/Card';
import StatusBadge from '../../../components/ui/StatusBadge';
import { APPLICATION_STATUSES, MOCK_APPLICATIONS } from '../../../constants/applications';

export default function DashboardPage() {
  const total = MOCK_APPLICATIONS.length;
  const activeCount = MOCK_APPLICATIONS.filter(
    (app) => !['Rejected', 'Offer'].includes(app.status)
  ).length;
  const interviewCount = MOCK_APPLICATIONS.filter((app) => app.status === 'Interview').length;
  const offerCount = MOCK_APPLICATIONS.filter((app) => app.status === 'Offer').length;

  const chartData = APPLICATION_STATUSES.map((status) => ({
    status,
    count: MOCK_APPLICATIONS.filter((app) => app.status === status).length,
  }));

  const stats = [
    { label: 'Total Applications', value: total, icon: Briefcase, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Active Pipeline', value: activeCount, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Interviews', value: interviewCount, icon: CalendarCheck, color: 'text-purple-600 bg-purple-50' },
    { label: 'Offers Received', value: offerCount, icon: Award, color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Overview of your job application pipeline (synthetic demo dataset)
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
        {stats.map(({ label, value, icon: Icon, color }) => (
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

      {/* Chart + Recent Applications */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <h2 className="text-base font-semibold text-slate-900">Applications by Status</h2>
          <p className="mb-4 text-xs text-slate-500">Distribution across all 6 tracking stages</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
          <p className="mb-4 text-xs text-slate-500">Latest tracked opportunities</p>
          <div className="divide-y divide-slate-100">
            {MOCK_APPLICATIONS.slice(0, 4).map((app) => (
              <div key={app.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{app.position}</p>
                  <p className="truncate text-xs text-slate-500">
                    {app.company} · {app.location}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
