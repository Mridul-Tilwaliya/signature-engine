const crypto = require('crypto');
const fs = require('fs');

/**
 * Calculates the SHA-256 hash of a file buffer.
 * @param {Buffer} buffer - The file buffer.
 * @returns {String} - The hex string of the hash.
 */
const calculateHash = (buffer) => {
  const hash = crypto.createHash('sha256');
  hash.update(buffer);
  return hash.digest('hex');
};

/**
 * Deletes a file from the filesystem.
 * @param {String} filePath - Path to the file.
 */
const deleteFile = (filePath) => {
  fs.unlink(filePath, (err) => {
    if (err) console.error(`Failed to delete file: ${filePath}`, err);
  });
};

module.exports = {
  calculateHash,
  deleteFile,
};
