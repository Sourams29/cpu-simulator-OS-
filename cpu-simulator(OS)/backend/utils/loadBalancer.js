// utils/loadBalancer.js
// Implements Static and Dynamic load balancing strategies

/**
 * Static Load Balancing - Round Robin Distribution
 * Distributes processes evenly across cores in order
 */
function staticLoadBalance(processes, numCores) {
  const cores = Array.from({ length: numCores }, (_, i) => ({
    id: i,
    queue: [],
    totalLoad: 0,
  }));

  processes.forEach((process, index) => {
    const coreIndex = index % numCores;
    cores[coreIndex].queue.push(process);
    cores[coreIndex].totalLoad += process.burstTime;
  });

  return cores;
}

/**
 * Dynamic Load Balancing - Least Loaded Core
 * Each new process is assigned to the core with the least current load
 */
function dynamicLoadBalance(processes, numCores) {
  const cores = Array.from({ length: numCores }, (_, i) => ({
    id: i,
    queue: [],
    totalLoad: 0,
  }));

  // Sort processes by arrival time first
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);

  sorted.forEach((process) => {
    // Find the core with the minimum total load
    const leastLoaded = cores.reduce((min, core) =>
      core.totalLoad < min.totalLoad ? core : min
    );
    leastLoaded.queue.push(process);
    leastLoaded.totalLoad += process.burstTime;
  });

  return cores;
}

/**
 * Run scheduling algorithm on each core independently
 * and compute per-core metrics
 */
function runOnCores(cores, algorithm, quantum = 2) {
  const { fcfs, sjf, roundRobin, calculateMetrics } = require('./schedulingAlgorithms');

  return cores.map((core) => {
    if (core.queue.length === 0) {
      return {
        coreId: core.id,
        results: [],
        timeline: [],
        metrics: {
          avgWaitingTime: 0,
          avgTurnaroundTime: 0,
          throughput: 0,
          cpuUtilization: 0,
          totalLoad: 0,
        },
      };
    }

    let schedResult;
    if (algorithm === 'FCFS') schedResult = fcfs(core.queue);
    else if (algorithm === 'SJF') schedResult = sjf(core.queue);
    else if (algorithm === 'RR') schedResult = roundRobin(core.queue, quantum);
    else schedResult = fcfs(core.queue);

    const { results, timeline } = schedResult;

    // Tag timeline entries with core ID
    timeline.forEach((entry) => (entry.core = core.id));

    const totalTime =
      results.length > 0 ? Math.max(...results.map((r) => r.endTime)) : 0;
    const metrics = calculateMetrics(results, totalTime || 1);
    metrics.totalLoad = core.totalLoad;

    return {
      coreId: core.id,
      results,
      timeline,
      metrics,
    };
  });
}

module.exports = { staticLoadBalance, dynamicLoadBalance, runOnCores };
