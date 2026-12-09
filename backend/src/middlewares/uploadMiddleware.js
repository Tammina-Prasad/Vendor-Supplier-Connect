const multer = require("multer");

module.exports = multer({
    storage: multer.memoryStorage(),
    limits: { files: 1, fileSize: 4 * 1024 * 1024 }
});
