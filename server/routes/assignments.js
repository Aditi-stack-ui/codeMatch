const router = require('express').Router();
const multer = require('multer');
const owned = require('../middleware/owned');
const c = require('../controllers/assignmentController');

const { MAX_FILE_MB } = require('../config');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_MB * 1024 * 1024 } });
router.post(
  '/',
  upload.fields([{ name: 'files' }, { name: 'template', maxCount: 1 }, { name: 'zip', maxCount: 1 }]),
  c.create
);
router.get('/', c.list);
router.get('/flagged', c.flagged);
router.get('/pair/:resultId', c.pair);
router.patch('/pair/:resultId/status', c.setStatus);
router.get('/:id/results', owned, c.results);
router.get('/:id/matrix', owned, c.matrix);
router.get('/:id/export', owned, c.exportCsv);
router.get('/:id/clusters', owned, c.clusters);
router.delete('/:id', owned, c.remove);

module.exports = router;