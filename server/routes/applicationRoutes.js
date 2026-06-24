const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   POST /api/applications
// @desc    Apply for a job
// @access  Private/Candidate
router.post('/', protect, authorize('Candidate'), async (req, res) => {
  try {
    const { job, coverLetter, resumeUrl } = req.body;
    
    const jobExists = await Job.findById(job);
    if (!jobExists) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const applicationExists = await Application.findOne({ job, candidate: req.user._id });
    if (applicationExists) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }

    const application = new Application({
      job,
      candidate: req.user._id,
      employer: jobExists.employer,
      coverLetter,
      resumeUrl
    });

    const createdApp = await application.save();
    res.status(201).json(createdApp);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/applications/employer
// @desc    Get applications for employer's jobs
// @access  Private/Employer
router.get('/employer', protect, authorize('Employer', 'Admin'), async (req, res) => {
  try {
    const applications = await Application.find({ employer: req.user._id })
      .populate('job', 'title')
      .populate('candidate', 'name email profile');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/applications/candidate
// @desc    Get jobs a candidate has applied to
// @access  Private/Candidate
router.get('/candidate', protect, authorize('Candidate'), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate('job', 'title company location salary employmentType');
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/applications/:id/status
// @desc    Update application status
// @access  Private/Employer
router.put('/:id/status', protect, authorize('Employer', 'Admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id);

    if (application) {
      if (application.employer.toString() !== req.user._id.toString() && req.user.role !== 'Admin') {
        return res.status(403).json({ message: 'Not authorized' });
      }

      application.status = status;
      const updatedApp = await application.save();
      res.json(updatedApp);
    } else {
      res.status(404).json({ message: 'Application not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
