const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'Job',
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  employer: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['Pending', 'Reviewed', 'Accepted', 'Rejected'],
    default: 'Pending',
  },
  coverLetter: {
    type: String,
  },
  resumeUrl: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('Application', applicationSchema);
