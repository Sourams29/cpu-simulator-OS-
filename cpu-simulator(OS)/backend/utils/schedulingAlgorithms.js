// utils/schedulingAlgorithms.js
// Implements FCFS, SJF, and Round Robin scheduling algorithms

/**
 * FCFS - First Come First Serve
 * Processes are executed in the order they arrive
 */
function fcfs(processes) {
  // Sort by arrival time
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const timeline = [];
  let currentTime = 0;

  const results = sorted.map((process) => {
    const startTime = Math.max(currentTime, process.arrivalTime);
    const endTime = startTime + process.burstTime;
    const waitingTime = startTime - process.arrivalTime;
    const turnaroundTime = endTime - process.arrivalTime;

    timeline.push({ processId: process.id, startTime, endTime, core: null });
    currentTime = endTime;

    return {
      ...process,
      startTime,
      endTime,
      waitingTime,
      turnaroundTime,
    };
  });

  return { results, timeline };
}

/**
 * SJF - Shortest Job First (Non-Preemptive)
 * At each scheduling decision, pick the process with shortest burst time
 */
function sjf(processes) {
  const remaining = [...processes].map((p) => ({ ...p }));
  const completed = [];
  const timeline = [];
  let currentTime = 0;

  while (remaining.length > 0) {
    // Get all processes that have arrived
    const available = remaining.filter((p) => p.arrivalTime <= currentTime);

    if (available.length === 0) {
      // Jump to next arrival time
      currentTime = Math.min(...remaining.map((p) => p.arrivalTime));
      continue;
    }

    // Pick shortest burst time
    available.sort((a, b) => a.burstTime - b.burstTime);
    const process = available[0];

    const startTime = currentTime;
    const endTime = startTime + process.burstTime;
    const waitingTime = startTime - process.arrivalTime;
    const turnaroundTime = endTime - process.arrivalTime;

    timeline.push({ processId: process.id, startTime, endTime, core: null });

    completed.push({ ...process, startTime, endTime, waitingTime, turnaroundTime });
    currentTime = endTime;

    // Remove from remaining
    const idx = remaining.findIndex((p) => p.id === process.id);
    remaining.splice(idx, 1);
  }

  return { results: completed, timeline };
}

/**
 * Round Robin - Each process gets a fixed time quantum
 * Preemptive algorithm that cycles through all ready processes
 */
function roundRobin(processes, quantum = 2) {
  const queue = [...processes]
    .sort((a, b) => a.arrivalTime - b.arrivalTime)
    .map((p) => ({ ...p, remainingTime: p.burstTime, startTime: null }));

  const completed = [];
  const timeline = [];
  let currentTime = 0;
  const readyQueue = [];
  let processIndex = 0;

  // Add first process if it has arrived
  while (processIndex < queue.length && queue[processIndex].arrivalTime <= currentTime) {
    readyQueue.push(queue[processIndex++]);
  }

  while (readyQueue.length > 0) {
    const process = readyQueue.shift();

    const execTime = Math.min(process.remainingTime, quantum);
    const startTime = currentTime;
    const endTime = currentTime + execTime;

    timeline.push({ processId: process.id, startTime, endTime, core: null });
    currentTime = endTime;
    process.remainingTime -= execTime;

    // Add newly arrived processes to ready queue
    while (processIndex < queue.length && queue[processIndex].arrivalTime <= currentTime) {
      readyQueue.push(queue[processIndex++]);
    }

    if (process.remainingTime > 0) {
      readyQueue.push(process); // Re-add to queue
    } else {
      // Process completed
      if (process.startTime === null) process.startTime = startTime;
      const finishTime = endTime;
      const turnaroundTime = finishTime - process.arrivalTime;
      const waitingTime = turnaroundTime - process.burstTime;
      completed.push({ ...process, endTime: finishTime, waitingTime, turnaroundTime });
    }
  }

  return { results: completed, timeline };
}

/**
 * Calculate aggregate metrics from scheduling results
 */
function calculateMetrics(results, totalTime) {
  if (!results || results.length === 0) return {};

  const avgWaitingTime =
    results.reduce((sum, p) => sum + p.waitingTime, 0) / results.length;
  const avgTurnaroundTime =
    results.reduce((sum, p) => sum + p.turnaroundTime, 0) / results.length;
  const throughput = results.length / totalTime;
  const totalBurstTime = results.reduce((sum, p) => sum + p.burstTime, 0);
  const cpuUtilization = (totalBurstTime / totalTime) * 100;

  return {
    avgWaitingTime: parseFloat(avgWaitingTime.toFixed(2)),
    avgTurnaroundTime: parseFloat(avgTurnaroundTime.toFixed(2)),
    throughput: parseFloat(throughput.toFixed(4)),
    cpuUtilization: parseFloat(cpuUtilization.toFixed(2)),
  };
}

module.exports = { fcfs, sjf, roundRobin, calculateMetrics };
