import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  MapPin,
  Calendar,
  ExternalLink,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'react-toastify';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import StatusBadge from '../../../components/ui/StatusBadge';
import EmptyState from '../../../components/common/EmptyState';
import { APPLICATION_STATUSES } from '../../../constants/applications';
import {
  listApplications,
  deleteApplication,
} from '../services/applicationService';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'company_asc', label: 'Company (A–Z)' },
  { value: 'company_desc', label: 'Company (Z–A)' },
  { value: 'deadline_asc', label: 'Deadline (Soonest)' },
  { value: 'deadline_desc', label: 'Deadline (Latest)' },
];

function formatDate(dateValue) {
  if (!dateValue) return '';
  return String(dateValue).split('T')[0];
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    totalPages: 0,
    totalResults: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: 10,
        sort,
      };
      if (statusFilter !== 'All') params.status = statusFilter;
      if (debouncedSearch) params.search = debouncedSearch;

      const res = await listApplications(params);
      setApplications(res.applications);
      setPagination(
        res.pagination || { page, limit: 10, totalPages: 0, totalResults: res.count }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load job applications.');
    } finally {
      setLoading(false);
    }
  }, [page, sort, statusFilter, debouncedSearch]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleDelete = async (id, company, jobTitle) => {
    const confirmed = window.confirm(
      `Delete application for "${jobTitle}" at "${company}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await deleteApplication(id);
      toast.success(`Deleted "${company}" application.`);
      if (applications.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        await loadApplications();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete application.');
    } finally {
      setDeletingId(null);
    }
  };

  const hasActiveFilters = Boolean(debouncedSearch) || statusFilter !== 'All' || sort !== 'newest';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Applications</h1>
          <p aria-live="polite" className="text-sm text-slate-600">
            Track, search, and manage your job applications ({pagination.totalResults} total)
          </p>
        </div>
        <Link to="/applications/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add Application
          </Button>
        </Link>
      </div>

      {/* Search, Status Filter & Sort Bar */}
      <Card padding="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="applications-search"
              name="search"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search job applications"
              placeholder="Search by company, job title, or location..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              id="applications-status-filter"
              name="status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by status"
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-auto"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              id="applications-sort"
              name="sort"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              aria-label="Sort applications"
              className="min-h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 sm:w-auto"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Loading / Error / Empty / List States */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
        </div>
      ) : error ? (
        <Card className="border-rose-200 bg-rose-50 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={loadApplications}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </Card>
      ) : applications.length === 0 && !hasActiveFilters ? (
        <EmptyState
          title="No job applications yet"
          description="Start tracking your job search by adding your first application."
          action={
            <Link to="/applications/new">
              <Button>
                <PlusCircle className="h-4 w-4" />
                Add Your First Application
              </Button>
            </Link>
          }
        />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No matching applications"
          description="Try clearing your search query or selecting a different status filter."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setStatusFilter('All');
                setSort('newest');
                setPage(1);
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {applications.map((app) => (
              <Card key={app.id} className="flex min-w-0 flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <h2 className="break-words text-base font-semibold text-slate-900">
                        {app.jobTitle}
                      </h2>
                      <p className="break-words text-sm font-medium text-indigo-600">{app.company}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {app.location || 'Unspecified'} ({app.jobType})
                    </span>
                    {app.appliedDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Applied: {formatDate(app.appliedDate)}
                      </span>
                    )}
                    {app.deadline && (
                      <span className="inline-flex items-center gap-1">
                        Deadline: {formatDate(app.deadline)}
                      </span>
                    )}
                    {app.salary && <span className="font-medium text-slate-700">{app.salary}</span>}
                  </div>

                  {app.notes && (
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {app.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                  {app.jobUrl ? (
                    <a
                      href={app.jobUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-indigo-600"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Job Link
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">No link</span>
                  )}

                  <div className="flex items-center gap-2">
                    <Link to={`/applications/${app.id}/edit`}>
                      <Button variant="ghost" size="sm" disabled={deletingId === app.id}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={deletingId === app.id}
                      className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                      onClick={() => handleDelete(app.id, app.company, app.jobTitle)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === app.id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <p className="text-xs text-slate-600">
                Page {pagination.page} of {pagination.totalPages} ({pagination.totalResults} total)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
