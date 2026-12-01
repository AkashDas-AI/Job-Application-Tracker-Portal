import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'react-toastify';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';
import EmptyState from '../../../components/common/EmptyState';
import {
  APPLICATION_STATUSES,
  JOB_TYPES,
  MOCK_APPLICATIONS,
} from '../../../constants/applications';

const EMPTY_FORM = {
  company: '',
  position: '',
  location: '',
  jobType: 'Full-Time',
  salary: '',
  jobUrl: '',
  appliedDate: new Date().toISOString().split('T')[0],
  applicationDeadline: '',
  status: 'Applied',
  notes: '',
};

export default function ApplicationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = id ? MOCK_APPLICATIONS.find((item) => item.id === id) : null;

  const [form, setForm] = useState(existing || EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (!form.company.trim()) next.company = 'Company name is required.';
    if (!form.position.trim()) next.position = 'Job title is required.';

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

    if (form.appliedDate && form.applicationDeadline && form.applicationDeadline < form.appliedDate) {
      next.applicationDeadline = 'Deadline cannot be earlier than the applied date.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  if (id && !existing) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <EmptyState
          title="Application not found"
          description="The requested demonstration application does not exist."
          action={
            <Link to="/applications">
              <Button>Back to Applications</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    toast.info(
      existing
        ? 'Phase 2 UI Preview: Update API will be connected in Phase 6.'
        : 'Phase 2 UI Preview: Create API will be connected in Phase 6.'
    );
    navigate('/applications');
  };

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
            {existing ? 'Edit Application' : 'Add Job Application'}
          </h1>
        </div>
      </div>

      <Card padding="p-6">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              id="company"
              label="Company Name *"
              placeholder="e.g., Northstar Systems"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              error={errors.company}
            />
            <Input
              id="position"
              label="Job Title *"
              placeholder="e.g., Full Stack Developer"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              error={errors.position}
            />
            <Input
              id="location"
              label="Location"
              placeholder="e.g., Bengaluru / Remote"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <Input
              id="jobType"
              label="Job Type"
              as="select"
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
            >
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Input>
            <Input
              id="salary"
              label="Salary / Compensation"
              placeholder="e.g., 10 LPA"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
            <Input
              id="status"
              label="Application Status"
              as="select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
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
            />
            <Input
              id="applicationDeadline"
              label="Application Deadline"
              type="date"
              value={form.applicationDeadline}
              onChange={(e) => setForm({ ...form, applicationDeadline: e.target.value })}
              error={errors.applicationDeadline}
            />
          </div>

          <Input
            id="jobUrl"
            label="Job Link"
            type="url"
            placeholder="https://careers.example.com/job/123"
            value={form.jobUrl}
            onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
            error={errors.jobUrl}
          />

          <Input
            id="notes"
            label="Notes"
            as="textarea"
            rows={4}
            placeholder="Interview rounds, referrals, or follow-up reminders..."
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Link to="/applications">
              <Button variant="secondary">Cancel</Button>
            </Link>
            <Button type="submit">
              <Save className="h-4 w-4" />
              {existing ? 'Update Application' : 'Save Application'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
