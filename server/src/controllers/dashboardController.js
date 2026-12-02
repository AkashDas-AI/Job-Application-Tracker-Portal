import mongoose from 'mongoose';
import JobApplication from '../models/JobApplication.js';

const STATUS_KEY_MAP = {
  Applied: 'applied',
  'Under Review': 'underReview',
  Shortlisted: 'shortlisted',
  Interview: 'interview',
  Offer: 'offer',
  Rejected: 'rejected',
};

/**
 * Computes user-scoped dashboard statistics using a single MongoDB $facet aggregation.
 * All date comparisons use UTC for deterministic cross-environment behavior.
 */
export async function getDashboardStats(req, res, next) {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const now = new Date();
    const startOfTodayUtc = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
    );

    const [facetResult] = await JobApplication.aggregate([
      { $match: { user: userId } },
      {
        $facet: {
          statusCounts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          monthlyActivity: [
            { $match: { appliedDate: { $ne: null } } },
            {
              $group: {
                _id: {
                  $dateToString: {
                    format: '%Y-%m',
                    date: '$appliedDate',
                    timezone: 'UTC',
                  },
                },
                count: { $sum: 1 },
              },
            },
            { $sort: { _id: 1 } },
            { $limit: 6 },
          ],
          recentApplications: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $limit: 5 },
            {
              $project: {
                _id: 0,
                id: { $toString: '$_id' },
                company: 1,
                jobTitle: 1,
                location: 1,
                status: 1,
                appliedDate: 1,
                deadline: 1,
              },
            },
          ],
          upcomingDeadlines: [
            {
              $match: {
                deadline: { $gte: startOfTodayUtc },
                status: { $nin: ['Offer', 'Rejected'] },
              },
            },
            { $sort: { deadline: 1, _id: 1 } },
            { $limit: 5 },
            {
              $project: {
                _id: 0,
                id: { $toString: '$_id' },
                company: 1,
                jobTitle: 1,
                status: 1,
                deadline: 1,
              },
            },
          ],
        },
      },
    ]);

    const stats = {
      totalApplications: 0,
      applied: 0,
      underReview: 0,
      shortlisted: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };

    for (const row of facetResult?.statusCounts || []) {
      const key = STATUS_KEY_MAP[row._id];
      if (key) {
        stats[key] = row.count;
        stats.totalApplications += row.count;
      }
    }

    const monthlyActivity = (facetResult?.monthlyActivity || []).map((item) => ({
      month: item._id,
      count: item.count,
    }));

    return res.status(200).json({
      success: true,
      stats,
      monthlyActivity,
      recentApplications: facetResult?.recentApplications || [],
      upcomingDeadlines: facetResult?.upcomingDeadlines || [],
    });
  } catch (error) {
    return next(error);
  }
}
