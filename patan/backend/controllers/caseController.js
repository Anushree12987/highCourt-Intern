import Case from '../models/Case.js';
import ActivityLog from '../models/ActivityLog.js';

// @desc    Get all cases with optional filtering & search
// @route   GET /api/cases
// @access  Private
export const getCases = async (req, res) => {
  const { status, type, search } = req.query;
  const queryObject = {};

  if (status) queryObject.status = status;
  if (type) queryObject.caseType = type;
  if (search) {
    queryObject.$or = [
      { caseId: { $regex: search, $options: 'i' } },
      { plaintiff: { $regex: search, $options: 'i' } },
      { defendant: { $regex: search, $options: 'i' } },
      { assignedJudge: { $regex: search, $options: 'i' } }
    ];
  }

  try {
    const cases = await Case.find(queryObject).sort({ createdAt: -1 });
    res.json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single case by ID
// @route   GET /api/cases/:id
// @access  Private
export const getCaseById = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }
    res.json(caseItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new case
// @route   POST /api/cases
// @access  Private
export const createCase = async (req, res) => {
  const { caseId, plaintiff, defendant, caseType, hearingDate, status, assignedJudge, description } = req.body;

  try {
    const caseExists = await Case.findOne({ caseId });
    if (caseExists) {
      return res.status(400).json({ message: 'Case with this ID already exists' });
    }

    const newCase = await Case.create({
      caseId,
      plaintiff,
      defendant,
      caseType,
      hearingDate,
      status,
      assignedJudge,
      description,
      createdBy: req.user.id
    });

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Create Case',
      details: `Created new case ${caseId} (${plaintiff} vs ${defendant})`
    });

    res.status(201).json(newCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update an existing case
// @route   PUT /api/cases/:id
// @access  Private
export const updateCase = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    // Update fields
    const updatedCase = await Case.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Update Case',
      details: `Updated case details for Case ID: ${caseItem.caseId}`
    });

    res.json(updatedCase);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a case
// @route   DELETE /api/cases/:id
// @access  Private/Admin
export const deleteCase = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    await Case.findByIdAndDelete(req.params.id);

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Delete Case',
      details: `Deleted Case ID: ${caseItem.caseId}`
    });

    res.json({ message: 'Case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload document / Attach document to case
// @route   POST /api/cases/:id/documents
// @access  Private
export const uploadCaseDocument = async (req, res) => {
  const { title, url } = req.body;

  try {
    const caseItem = await Case.findById(req.params.id);

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    caseItem.documents.push({ title, url });
    await caseItem.save();

    await ActivityLog.create({
      username: req.user.username,
      role: req.user.role,
      action: 'Upload Document',
      details: `Uploaded document "${title}" for Case ID: ${caseItem.caseId}`
    });

    res.status(201).json(caseItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
