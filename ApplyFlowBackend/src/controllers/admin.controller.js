import { asyncHandler } from '../utils/asyncHandler.js'

export function createAdminStatsController({ User, Application }) {
  return asyncHandler(async (_request, response) => {
    const [totalUsers, totalApplications, applicationStatuses] = await Promise.all([
      User.countDocuments({ role: 'USER' }),
      Application.countDocuments(),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ])

    const statusCounts = Object.fromEntries(
      applicationStatuses.map(({ _id, count }) => [_id, count]),
    )
    response.status(200).json({
      totalUsers,
      totalApplications,
      applicationStatuses: statusCounts,
    })
  })
}
