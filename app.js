// ==== DOM Elements ====
const views = {
    upload: document.getElementById('view-upload'),
    config: document.getElementById('view-config'),
    pipeline: document.getElementById('view-pipeline'),
    results: document.getElementById('view-results')
};

const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const filenameDisplay = document.getElementById('filename-display');
const btnBrowse = document.getElementById('browse-btn');
const btnStartPipeline = document.getElementById('start-pipeline-btn');

// Pipeline Tracker Elements
const statusText = document.getElementById('pipeline-status-text');
const steps = [
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3'),
    document.getElementById('step-4')
];

// ==== Application State ====
let currentView = 'upload';

// ==== Utilities ====
function switchView(viewName) {
    // Hide all
    Object.values(views).forEach(el => el.classList.remove('active-view'));
    // Show target
    views[viewName].classList.add('active-view');
    currentView = viewName;
}

// ==== Interaction: Upload Dataset ====
btnBrowse.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFileSelect(e.target.files[0].name);
    }
});

// Drag and drop logic
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
});
function preventDefaults(e) { e.preventDefault(); e.stopPropagation(); }

['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-active'), false);
});
['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-active'), false);
});

dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length > 0) {
        handleFileSelect(files[0].name);
    }
});

function handleFileSelect(filename) {
    // Simulate backend file parsing logic -> Transition to Config view
    filenameDisplay.textContent = filename;
    setTimeout(() => {
        switchView('config');
    }, 400); // Small delay for UX
}


// ==== Interaction: Start Pipeline Execution ====
btnStartPipeline.addEventListener('click', () => {
    switchView('pipeline');
    startPipelineSimulation();
});

function startPipelineSimulation() {
    // This function mimics the async workflow mapped out in our architecture.
    // In a real app, this would be a WebSocket listener or polling `GET /job/status`.
    
    const pipelinePhases = [
        { title: "Analyzing data distribution & missing values...", delay: 2000 },
        { title: "Generating polynomial features & normalizations...", delay: 2500 },
        { title: "Training Random Forest, XGBoost, & Neural Nets...", delay: 3500 },
        { title: "Tuning hyper-parameters for optimal accuracy...", delay: 2000 },
        { title: "Finalizing and extracting explainability...", delay: 1000 }
    ];

    let currentPhase = 0;

    function processNextPhase() {
        if (currentPhase < steps.length) {
            // Update UI Tracker
            if (currentPhase > 0) {
                // Mark previous as done
                steps[currentPhase - 1].classList.remove('step-active');
                steps[currentPhase - 1].classList.add('step-done');
                steps[currentPhase - 1].querySelector('.step-icon').textContent = '✓';
            }
            // Mark current as active
            steps[currentPhase].classList.add('step-active');
            statusText.textContent = pipelinePhases[currentPhase].title;

            // Wait and proceed
            setTimeout(() => {
                currentPhase++;
                processNextPhase();
            }, pipelinePhases[currentPhase].delay);

        } else {
            // Mark last step done
            steps[3].classList.remove('step-active');
            steps[3].classList.add('step-done');
            steps[3].querySelector('.step-icon').textContent = '✓';
            statusText.textContent = pipelinePhases[4].title;

            // Transition to results
            setTimeout(() => {
                switchView('results');
                renderCharts();
            }, pipelinePhases[4].delay);
        }
    }

    processNextPhase(); // Start
}

// ==== Interaction: Results Rendering ====

// Modern Chart.js Config to match Dark UI theme
Chart.defaults.color = '#9ba3af';
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(5, 2, 10, 0.9)';
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.1)';
Chart.defaults.plugins.tooltip.borderWidth = 1;

function renderCharts() {
    // 1. SHAP Feature Importance Chart (Bar Chart)
    const ctxShap = document.getElementById('shapChart').getContext('2d');
    new Chart(ctxShap, {
        type: 'bar',
        data: {
            labels: ['Feature.MonthlyCharges', 'Feature.Tenure', 'Feature.Contract_TwoYear', 'Feature.InternetService_Fiber', 'Feature.PaperlessBilling'],
            datasets: [{
                label: 'Mean Absolute SHAP Value',
                data: [0.85, 0.62, -0.45, 0.38, 0.12],
                backgroundColor: (context) => {
                    const ctx = context.chart.ctx;
                    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
                    gradient.addColorStop(0, 'rgba(0, 240, 255, 0.8)'); // Cyan
                    gradient.addColorStop(1, 'rgba(112, 0, 255, 0.8)'); // Purple
                    return gradient;
                },
                borderRadius: 4,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y', // Horizontal bar chart
            plugins: { legend: { display: false } },
            scales: {
                x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } },
                y: { grid: { display: false } }
            }
        }
    });

    // 2. Model Benchmarks (Line/Radar Chart)
    const ctxBench = document.getElementById('benchmarkChart').getContext('2d');
    new Chart(ctxBench, {
        type: 'radar',
        data: {
            labels: ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'AUC-ROC'],
            datasets: [
                {
                    label: 'Winning Model (XGBoost)',
                    data: [0.95, 0.92, 0.89, 0.90, 0.96],
                    backgroundColor: 'rgba(112, 0, 255, 0.2)',
                    borderColor: 'rgba(112, 0, 255, 1)',
                    pointBackgroundColor: 'rgba(0, 240, 255, 1)',
                    borderWidth: 2,
                },
                {
                    label: 'Baseline (Random Forest)',
                    data: [0.83, 0.81, 0.78, 0.79, 0.85],
                    backgroundColor: 'rgba(255, 255, 255, 0.05)',
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 2,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                r: {
                    angleLines: { color: 'rgba(255,255,255,0.1)' },
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    pointLabels: { color: '#9ba3af' },
                    ticks: { display: false }
                }
            },
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });
}

// ==== Interaction: Nav & Modals ====

document.querySelector('.nav-links a:nth-child(1)').addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
    e.target.classList.add('active');
    
    // Reset simulation
    document.getElementById('filename-display').textContent = 'dataset.csv';
    steps.forEach(s => {
        s.classList.remove('step-active', 'step-done');
        s.querySelector('.step-icon').textContent = s.id.split('-')[1];
    });
    
    switchView('upload');
});

const modal = document.getElementById('detail-modal');
const modalTitle = document.getElementById('modal-title');
const modalCode = document.getElementById('modal-code');
const closeModal = document.getElementById('close-modal');

function showModal(title, codeText) {
    modalTitle.textContent = title;
    modalCode.textContent = codeText;
    modal.classList.add('active');
}

closeModal.addEventListener('click', () => modal.classList.remove('active'));

document.querySelector('.secondary-btn').addEventListener('click', () => {
    showModal('Download .PKL Model', `Processing model weights...
Serialization format: Pickle (.pkl)
Size: 45.3MB

Download simulation successful! Model can now be loaded via:
import pickle
model = pickle.load(open('xgboost_best_v1.pkl', 'rb'))`);
});

document.querySelector('.glow-btn').addEventListener('click', () => {
    showModal('Deployment API Endpoint', `// The model is hosted and ready for real-time inference!
// Production Endpoint: https://api.neurosync.com/v1/predict/xgb-model

curl -X POST "https://api.neurosync.com/v1/predict/xgb-model" \\
     -H "Content-Type: application/json" \\
     -d '{
       "features": {
         "MonthlyCharges": 85.5,
         "Tenure": 12,
         "Contract_TwoYear": 0,
         "InternetService_Fiber": 1,
         "PaperlessBilling": 1
       }
     }'

// Expected JSON Response:
// { "prediction": 1, "confidence": 0.89, "class": "Churn" }`);
});
