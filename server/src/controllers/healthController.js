export function getHealth(_req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    message: 'Job Application Tracker Portal API is running',
    timestamp: new Date().toISOString(),
  });
}
