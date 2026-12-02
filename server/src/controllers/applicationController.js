import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';
import AppError from '../utils/AppError.js';

const ALLOWED_FIELDS = [
  'company',
  'jobTitle',
  'location',
  'jobType',
  'salary',
  'jobUrl',
  'appliedDate',
  'deadline',
  'notes',
  'status',
];

function pickAllowedFields(body) {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      if (field === 'deadline' && body[field] === '') {
        payload.deadline = null;
      } else if (field === 'appliedDate' && body[field] === '') {
        continue;
      } else {
        payload[field] = body[field];
      }
    }
  }
  return payload;
}

function formatApplication(doc) {
  return {
    id: String(doc._id),
    user: String(doc.user),
    company: doc.company,
    jobTitle: doc.jobTitle,
    location: doc.location,
    jobType: doc.jobType,
    salary: doc.salary,
    jobUrl: doc.jobUrl,
    appliedDate: doc.appliedDate,
    deadline: doc.deadline,
    notes: doc.notes,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function findOwnedApplication(applicationId, userId) {
  const application = await JobApplication.findById(applicationId);
  if (!application) {
    throw new AppError('Job application not found.', 404);
  }
  if (String(application.user) !== String(userId)) {
    throw new AppError('You do not have permission to access this application.', 403);
  }
  return application;
}

export async function createApplication(req, res, next) {
  try {
    const payload = pickAllowedFields(req.body);
    const application = await JobApplication.create({
      ...payload,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      application: formatApplication(application),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.entries(error.errors).map(([field, err]) => ({
        field,
        message: err.message,
      }));
      return next(new AppError('Validation failed.', 400, errors));
    }
    return next(error);
  }
}

const SORT_MAP = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  company_asc: { company: 1, _id: 1 },
  company_desc: { company: -1, _id: -1 },
};

export async function getApplications(req, res, next) {
  try {
    const filter = { user: req.user._id };

    if (req.query.status && req.query.status !== 'All') {
      filter.status = String(req.query.status);
    }

    if (req.query.search && String(req.query.search).trim()) {
      const escaped = String(req.query.search)
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ company: regex }, { jobTitle: regex }, { location: regex }];
    }

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const sortKey = String(req.query.sort || 'newest');

    const totalResults = await JobApplication.countDocuments(filter);
    const totalPages = totalResults === 0 ? 0 : Math.ceil(totalResults / limit);

    let applications;
    if (sortKey === 'deadline_asc' || sortKey === 'deadline_desc') {
      const dir = sortKey === 'deadline_asc' ? 1 : -1;
      const aggFilter = {
        ...filter,
        user: new mongoose.Types.ObjectId(req.user._id),
      };
      applications = await JobApplication.aggregate([
        { $match: aggFilter },
        {
          $addFields: {
            hasDeadline: { $cond: [{ $ne: ['$deadline', null] }, 0, 1] },
          },
        },
        { $sort: { hasDeadline: 1, deadline: dir, _id: dir } },
        { $skip: skip },
        { $limit: limit },
      ]);
    } else {
      const sortSpec = SORT_MAP[sortKey] || SORT_MAP.newest;
      applications = await JobApplication.find(filter)
        .sort(sortSpec)
        .skip(skip)
        .limit(limit);
    }

    return res.status(200).json({
      success: true,
      count: applications.length,
      pagination: {
        page,
        limit,
        totalPages,
        totalResults,
      },
      applications: applications.map(formatApplication),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getApplicationById(req, res, next) {
  try {
    const application = await findOwnedApplication(req.params.id, req.user._id);
    return res.status(200).json({
      success: true,
      application: formatApplication(application),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const updates = pickAllowedFields(req.body);
    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid fields provided for update.', 400));
    }

    const application = await findOwnedApplication(req.params.id, req.user._id);

    for (const [key, value] of Object.entries(updates)) {
      application[key] = value;
    }

    await application.save();

    return res.status(200).json({
      success: true,
      application: formatApplication(application),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.entries(error.errors).map(([field, err]) => ({
        field,
        message: err.message,
      }));
      return next(new AppError('Validation failed.', 400, errors));
    }
    return next(error);
  }
}

export async function deleteApplication(req, res, next) {
  try {
    const application = await findOwnedApplication(req.params.id, req.user._id);
    await application.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Job application deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
