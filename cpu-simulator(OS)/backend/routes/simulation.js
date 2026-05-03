// routes/simulation.js
// API routes for simulation endpoints

const express = require('express');
const router = express.Router();
const {
  runSimulation,
  generateProcesses,
  compareAlgorithms,
} = require('../controllers/simulationController');

// POST /api/simulation/run - Run a simulation
router.post('/run', runSimulation);

// GET /api/simulation/generate - Generate random processes
router.get('/generate', generateProcesses);

// POST /api/simulation/compare - Compare algorithms
router.post('/compare', compareAlgorithms);

module.exports = router;
