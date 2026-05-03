// controllers/simulationController.js
// Handles all simulation business logic

const { v4: uuidv4 } = require('uuid');
const { fcfs, sjf, roundRobin, calculateMetrics } = require('../utils/schedulingAlgorithms');
const { staticLoadBalance, dynamicLoadBalance, runOnCores } = require('../utils/loadBalancer');

/**
 * Run a full simulation with given parameters
 */
function runSimulation(req, res) {
  try {
    const {
      processes,
      numCores = 4,
      algorithm = 'FCFS',
      loadBalanceStrategy = 'dynamic',
      quantum = 2,
    } = req.body;

    // Validate input
    if (!processes || processes.length === 0) {
      return res.status(400).json({ error: 'No processes provided' });
    }

    // Validate processes
    for (const p of processes) {
      if (!p.id || p.arrivalTime === undefined || p.burstTime === undefined || p.priority === undefined) {
        return res.status(400).json({ error: 'Invalid process format. Required: id, arrivalTime, burstTime, priority' });
      }
      if (p.burstTime <= 0) {
        return res.status(400).json({ error: `Process ${p.id} has invalid burstTime (must be > 0)` });
      }
    }

    // Step 1: Distribute processes across cores
    let cores;
    if (loadBalanceStrategy === 'static') {
      cores = staticLoadBalance(processes, numCores);
    } else {
      cores = dynamicLoadBalance(processes, numCores);
    }

    // Step 2: Run scheduling algorithm on each core
    const coreResults = runOnCores(cores, algorithm, quantum);

    // Step 3: Compute global metrics
    const allResults = coreResults.flatMap((c) => c.results);
    const globalTotalTime = allResults.length > 0
      ? Math.max(...allResults.map((r) => r.endTime))
      : 0;
    const globalMetrics = calculateMetrics(allResults, globalTotalTime || 1);

    // Per-core utilization
    const coreUtilization = coreResults.map((c) => ({
      coreId: c.coreId,
      utilization: c.metrics.cpuUtilization,
      processCount: c.results.length,
      totalLoad: c.metrics.totalLoad,
    }));

    // Build combined timeline sorted by start time
    const fullTimeline = coreResults
      .flatMap((c) => c.timeline)
      .sort((a, b) => a.startTime - b.startTime);

    res.json({
      success: true,
      data: {
        coreResults,
        globalMetrics,
        coreUtilization,
        fullTimeline,
        config: { numCores, algorithm, loadBalanceStrategy, quantum },
      },
    });
  } catch (error) {
    console.error('Simulation error:', error);
    res.status(500).json({ error: 'Simulation failed', details: error.message });
  }
}

/**
 * Generate random processes for testing
 */
function generateProcesses(req, res) {
  try {
    const { count = 8, maxArrival = 10, maxBurst = 10 } = req.query;
    const numCount = Math.min(parseInt(count), 20);

    const processes = Array.from({ length: numCount }, (_, i) => ({
      id: `P${i + 1}`,
      arrivalTime: Math.floor(Math.random() * parseInt(maxArrival)),
      burstTime: Math.floor(Math.random() * parseInt(maxBurst)) + 1,
      priority: Math.floor(Math.random() * 5) + 1,
    }));

    res.json({ success: true, data: processes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate processes' });
  }
}

/**
 * Compare two algorithms on the same process set
 */
function compareAlgorithms(req, res) {
  try {
    const { processes, numCores = 4, loadBalanceStrategy = 'dynamic', quantum = 2 } = req.body;

    if (!processes || processes.length === 0) {
      return res.status(400).json({ error: 'No processes provided' });
    }

    const algorithms = ['FCFS', 'SJF', 'RR'];
    const comparison = {};

    algorithms.forEach((algo) => {
      let cores;
      if (loadBalanceStrategy === 'static') {
        cores = staticLoadBalance(processes, numCores);
      } else {
        cores = dynamicLoadBalance(processes, numCores);
      }

      const coreResults = runOnCores(cores, algo, quantum);
      const allResults = coreResults.flatMap((c) => c.results);
      const totalTime = allResults.length > 0
        ? Math.max(...allResults.map((r) => r.endTime))
        : 0;
      const metrics = calculateMetrics(allResults, totalTime || 1);

      comparison[algo] = {
        metrics,
        coreUtilization: coreResults.map((c) => c.metrics.cpuUtilization),
      };
    });

    res.json({ success: true, data: comparison });
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ error: 'Comparison failed', details: error.message });
  }
}

module.exports = { runSimulation, generateProcesses, compareAlgorithms };
