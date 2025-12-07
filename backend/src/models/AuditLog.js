const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  originalPdfHash: {
    type: String,
    required: true,
  },
  signedPdfHash: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  signatureData: {
    x: Number,
    y: Number,
    width: Number,
    height: Number,
    pageIndex: Number,
  },
  originalFileName: String,
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
