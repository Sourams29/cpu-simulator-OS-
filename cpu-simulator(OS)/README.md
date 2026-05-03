# ⚡ Intelligent Multi-Core CPU Load Balancer & Task Scheduling Simulator

A full-stack web application that simulates CPU scheduling algorithms and load balancing strategies across multiple CPU cores.

---

## 🗂 Project Structure

```
cpu-simulator/
├── backend/               # Node.js + Express API
│   ├── controllers/
│   │   └── simulationController.js
│   ├── routes/
│   │   └── simulation.js
│   ├── utils/
│   │   ├── schedulingAlgorithms.js  # FCFS, SJF, Round Robin
│   │   └── loadBalancer.js          # Static & Dynamic balancing
│   ├── server.js
│   └── package.json
│
├── frontend/              # React.js App
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Charts/              # Recharts visualizations
│   │   │   ├── Controls/            # Algorithm selector & controls
│   │   │   ├── CorePanel/           # Per-core visualization
│   │   │   ├── Dashboard/           # Main dashboard & metrics
│   │   │   └── ProcessForm/         # Process input form
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── netlify.toml
│   └── package.json
│
├── package.json           # Root convenience scripts
└── README.md
```

---

## ⚙️ Features

### Scheduling Algorithms
| Algorithm | Description |
|-----------|-------------|
| **FCFS** | First Come First Serve — executes in arrival order |
| **SJF** | Shortest Job First — minimizes average waiting time |
| **Round Robin** | Time-sliced with configurable quantum (1–10 units) |

### Load Balancing Strategies
| Strategy | Description |
|----------|-------------|
| **Dynamic** | Assigns each process to the least-loaded core |
| **Static** | Round-robin distribution across cores |

### Core Features
- 🖥 Simulate 2–8 CPU cores simultaneously
- 📋 Add processes manually or generate random ones
- 🎮 Step-by-step playback with adjustable speed
- 📊 Real-time Gantt chart (execution timeline)
- 📈 CPU utilization bar chart per core
- ⚖️ Algorithm comparison mode (FCFS vs SJF vs RR)
- 📐 Metrics: Avg Waiting Time, Turnaround Time, Throughput, CPU Utilization

---

## 🚀 Running Locally

### Prerequisites
- Node.js v18+ 
- npm v8+

### Step 1: Clone / Download
```bash
# Extract the zip, then:
cd cpu-simulator
```

### Step 2: Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 3: Run Backend
```bash
cd backend
npm run dev      # with auto-reload (nodemon)
# OR
npm start        # production mode
```
Backend runs at: `http://localhost:5000`

### Step 4: Run Frontend
Open a **new terminal**:
```bash
cd frontend
npm start
```
Frontend runs at: `http://localhost:3000`

### Step 5: Open the App
Visit `http://localhost:3000` in your browser.

---

## 🌐 Deployment

### Frontend → Netlify

1. Build the frontend:
   ```bash
   cd frontend
   npm run build
   ```

2. Go to [netlify.com](https://netlify.com) → "Add new site" → "Deploy manually"

3. Drag & drop the `frontend/build` folder

4. OR connect your GitHub repo:
   - Build command: `npm run build`
   - Publish directory: `build`
   - Base directory: `frontend`

5. Set environment variable in Netlify dashboard:
   ```
   REACT_APP_API_URL = https://your-backend.onrender.com/api
   ```

6. The `netlify.toml` file handles SPA routing automatically.

---

### Backend → Render

1. Go to [render.com](https://render.com) → "New Web Service"

2. Connect your GitHub repo (or upload manually)

3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

4. Render auto-assigns a `PORT` environment variable.

5. Copy your Render URL (e.g., `https://cpu-simulator-api.onrender.com`)

6. Update the Netlify env var: `REACT_APP_API_URL=https://cpu-simulator-api.onrender.com/api`

---

### Backend → Railway

1. Go to [railway.app](https://railway.app) → "New Project" → "Deploy from GitHub"

2. Select your repo, set root to `backend`

3. Railway auto-detects Node.js and sets `PORT`

4. Copy your Railway URL and update frontend env var

---

## 🧪 API Endpoints

### `POST /api/simulation/run`
Run a simulation with given config.

**Request body:**
```json
{
  "processes": [
    { "id": "P1", "arrivalTime": 0, "burstTime": 5, "priority": 2 },
    { "id": "P2", "arrivalTime": 1, "burstTime": 3, "priority": 1 }
  ],
  "numCores": 4,
  "algorithm": "FCFS",
  "loadBalanceStrategy": "dynamic",
  "quantum": 2
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "coreResults": [...],
    "globalMetrics": {
      "avgWaitingTime": 2.5,
      "avgTurnaroundTime": 7.0,
      "throughput": 0.2,
      "cpuUtilization": 80.0
    },
    "coreUtilization": [...],
    "fullTimeline": [...]
  }
}
```

### `GET /api/simulation/generate?count=8`
Generate random processes.

### `POST /api/simulation/compare`
Compare FCFS, SJF, and RR on the same process set.

---

## 📋 Sample Test Data

```json
[
  { "id": "P1", "arrivalTime": 0, "burstTime": 5, "priority": 2 },
  { "id": "P2", "arrivalTime": 1, "burstTime": 3, "priority": 1 },
  { "id": "P3", "arrivalTime": 2, "burstTime": 8, "priority": 3 },
  { "id": "P4", "arrivalTime": 3, "burstTime": 2, "priority": 2 },
  { "id": "P5", "arrivalTime": 4, "burstTime": 6, "priority": 1 },
  { "id": "P6", "arrivalTime": 5, "burstTime": 4, "priority": 3 },
  { "id": "P7", "arrivalTime": 0, "burstTime": 7, "priority": 2 },
  { "id": "P8", "arrivalTime": 2, "burstTime": 1, "priority": 1 }
]
```

---

## 🧩 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Recharts, Axios |
| Backend | Node.js, Express |
| Styling | Custom CSS (dark industrial theme) |
| Fonts | Share Tech Mono, Exo 2 (Google Fonts) |
| Deploy (FE) | Netlify |
| Deploy (BE) | Render / Railway |

---

## 📝 License
MIT
