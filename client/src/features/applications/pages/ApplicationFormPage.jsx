import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/common/EmptyState';
import { APPLICATION_STATUSES, JOB_TYPES } from '../../../constants/applications';
import {
  createApplication,
  getApplicationById,
  updateApplication,
} from '../services/applicationService';

const EMPTY_FORM = {
  company: '',
  jobTitle: '',
  location: '',
  jobType: 'Full-Time',
  salary: '',
  jobUrl: '',
  appliedDate: new Date().toISOString().split('T')[0],
  deadline: '',
  status: 'Applied',
  notes: '',
};

function toDateInput(value) {
  if (!value) return '';
  return String(value).split('T')[0];
}

export default function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [loadingRecord, setLoadingRecord] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      setForm(EMPTY_FORM);
      setLoadingRecord(false);
      setLoadError('');
      return;
    }

    let cancelled = false;
    setLoadingRecord(true);
    setLoadError('');

    getApplicationById(id)
      .then((app) => {
        if (cancelled) return;
        setForm({
          company: app.company || '',
          jobTitle: app.jobTitle || '',
          location: app.location || '',
          jobType: app.jobType || 'Full-Time',
          salary: app.salary || '',
          jobUrl: app.jobUrl || '',
          appliedDate: toDateInput(app.appliedDate),
          deadline: toDateInput(app.deadline),
          status: app.status || 'Applied',
          notes: app.notes || '',
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err.response?.data?.message || 'Application not found.');
      })
      .finally(() => {
        if (!cancelled) setLoadingRecord(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const validate = () => {
    const next = {};
    if (!form.company.trim()) next.company = 'Company name is required.';
    if (!form.jobTitle.trim()) next.jobTitle = 'Job title is required.';

    if (form.jobUrl.trim()) {
      try {
        const parsed = new URL(form.jobUrl.trim());
        if (!['http:', 'https:'].includes(parsed.protocol)) {
          next.jobUrl = 'Job link must start with http:// or https://.';
        }
      } catch {
        next.jobUrl = 'Enter a valid URL (e.g., https://careers.example.com/job).';
      }
    }

    if (form.appliedDate && form.deadline && form.deadline < form.appliedDate) {
      next.deadline = 'Deadline cannot be earlier than the applied date.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || !validate()) return;

    setServerError('');
    setSubmitting(true);

    const payload = {
      company: form.company.trim(),
      jobTitle: form.jobTitle.trim(),
      location: form.location.trim(),
      jobType: form.jobType,
      salary: form.salary.trim(),
      jobUrl: form.jobUrl.trim(),
      appliedDate: form.appliedDate || undefined,
      deadline: form.deadline || null,
      status: form.status,
      notes: form.notes.trim(),
    };

    try {
      if (isEdit) {
        await updateApplication(id, payload);
        toast.success('Application updated successfully.');
      } else {
        await createApplication(payload);
        toast.success('Application created successfully.');
      }
      navigate('/applications');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const mapped = {};
        for (const item of apiErrors) {
          if (item.field) mapped[item.field] = item.message;
        }
        setErrors((prev) => ({ ...prev, ...mapped }));
      }
      setServerError(err.response?.data?.message || 'Unable to save application.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRecord) {
    return (
      <div className="flex justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (isEdit && loadError) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <EmptyState
          title="Unable to load application"
          description={loadError}
          action={
            <Link to="/applications">
              <Button>Back to Applications</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to applications
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {isEdit ? 'Edit Application' : 'Add Job Application'}
          </h1>
        </div>
      </div>

      <Card padding="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
            >
              {serverError}
            </div>
          )}

          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Role &amp; Company Details
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="company"
                label="Company Name *"
                placeholder="e.g., Northstar Systems"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                error={errors.company}
                disabled={submitting}
              />
              <Input
                id="jobTitle"
                label="Job Title *"
                placeholder="e.g., Full Stack Developer"
                value={form.jobTitle}
                onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                error={errors.jobTitle}
                disabled={submitting}
              />
              <Input
                id="location"
                label="Location"
                placeholder="e.g., Bengaluru / Remote"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                disabled={submitting}
              />
              <Input
                id="jobType"
                label="Job Type"
                as="select"
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                disabled={submitting}
              >
                {JOB_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Input>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status, Compensation &amp; Dates
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="salary"
                label="Salary / Compensation"
                placeholder="e.g., 10 LPA"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                disabled={submitting}
              />
              <Input
                id="status"
                label="Application Status"
                as="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                disabled={submitting}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Input>
              <Input
                id="appliedDate"
                label="Applied Date"
                type="date"
                value={form.appliedDate}
                onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
                disabled={submitting}
              />
              <Input
                id="deadline"
                label="Application Deadline"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                error={errors.deadline}
                disabled={submitting}
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="border-b border-slate-100 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Job Link &amp; Notes
            </h2>
            <Input
              id="jobUrl"
              label="Job Link"
              type="url"
              placeholder="https://careers.example.com/job/123"
              value={form.jobUrl}
              onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              error={errors.jobUrl}
              disabled={submitting}
            />

            <Input
              id="notes"
              label="Notes"
              as="textarea"
              rows={4}
              placeholder="Interview rounds, referrals, or follow-up reminders..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              disabled={submitting}
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <Link to="/applications" className="w-full sm:w-auto">
              <Button variant="secondary" className="w-full sm:w-auto" disabled={submitting}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" className="w-full sm:w-auto" disabled={submitting}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {submitting
                ? 'Saving...'
                : isEdit
                ? 'Update Application'
                : 'Save Application'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
