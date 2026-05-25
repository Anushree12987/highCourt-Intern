import Report from '../models/Report.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all reports
// @route   GET /api/reports
// @access  Private
export const getReports = async (req, res) => {
  try {
    const reports = await Report.find({}).sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new report
// @route   POST /api/reports
// @access  Private
export const createReport = async (req, res) => {
  const { title, description, reportType, fileUrl, data } = req.body;

  try {
    const newReport = await Report.create({
      title,
      description,
      reportType,
      fileUrl,
      data,
      generatedBy: req.user.fullName || req.user.username
    });

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Create Report',
      details: `Generated a new report: ${title} (${reportType})`
    });

    res.status(201).json(newReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a report
// @route   DELETE /api/reports/:id
// @access  Private/Admin
export const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    await Report.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Delete Report',
      details: `Deleted report: ${report.title}`
    });

    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
