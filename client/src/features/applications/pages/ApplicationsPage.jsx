import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  MapPin,
  Calendar,
  ExternalLink,
  Pencil,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import EmptyState from '../../../components/common/EmptyState';
import { APPLICATION_STATUSES, MOCK_APPLICATIONS } from '../../../constants/applications';

export default function ApplicationsPage() {
  const [applications, setApplications] = useState(MOCK_APPLICATIONS);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        app.company.toLowerCase().includes(q) ||
        app.position.toLowerCase().includes(q) ||
        app.location.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, search, statusFilter]);

  const handleDeleteDemo = (id, company) => {
    setApplications((prev) => prev.filter((item) => item.id !== id));
    toast.success(`Removed "${company}" from Phase 2 demo list.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Applications</h1>
          <p className="text-sm text-slate-600">
            Track, search, and manage your job applications ({filtered.length} shown)
          </p>
        </div>
        <Link to="/applications/new">
          <Button>
            <PlusCircle className="h-4 w-4" />
            Add Application
          </Button>
        </Link>
      </div>

      {/* Search & Status Filter Bar */}
      <Card padding="p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by company, job title, or location..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="All">All Statuses</option>
            {APPLICATION_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Applications Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching applications"
          description="Try clearing your search query or selecting a different status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((app) => (
            <Card key={app.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-slate-900">
                      {app.position}
                    </h2>
                    <p className="text-sm font-medium text-indigo-600">{app.company}</p>
                  </div>
                  <StatusBadge status={app.status} />
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {app.location} ({app.jobType})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    Applied: {app.appliedDate}
                  </span>
                  {app.salary && <span className="font-medium text-slate-700">{app.salary}</span>}
                </div>

                {app.notes && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">{app.notes}</p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                <a
                  href={app.jobUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-indigo-600"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Job Link
                </a>

                <div className="flex items-center gap-2">
                  <Link to={`/applications/${app.id}/edit`}>
                    <Button variant="ghost" size="sm">
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    onClick={() => handleDeleteDemo(app.id, app.company)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
