// State
const state = {
    convex: { x: 0.15, iteration: 0, path: [], running: false },
    nonConvex: { x: 0.15, iteration: 0, path: [], running: false },
    learningRate: 0.01,
    speed: 50
};

// ========================================
// MATHEMATICAL FUNCTIONS (Lines 9-26)
// ========================================

// CONVEX FUNCTION: f(x) = 2.5(x - 0.5)² + 0.05
// This is a quadratic (parabola) - classic convex function with single global minimum at x=0.5
function convexFunction(x) {
    return 2.5 * (x - 0.5) * (x - 0.5) + 0.05;
}

// CONVEX GRADIENT: f'(x) = 5(x - 0.5)
// Analytical derivative of the convex function
// Tells us the slope (direction and steepness) at any point x
function convexGradient(x) {
    return 5 * (x - 0.5);
}

// NON-CONVEX FUNCTION: Complex polynomial + sinusoidal function
// f(x) = 0.3(x-0.5)⁴ - 0.6(x-0.5)² + 0.08sin(15x) + 0.35
// Creates multiple local minima - realistic for neural network loss landscapes
function nonConvexFunction(x) {
    return 0.3 * Math.pow(x - 0.5, 4) - 0.6 * Math.pow(x - 0.5, 2) + 0.08 * Math.sin(15 * x) + 0.35;
}

// NON-CONVEX GRADIENT: Numerical approximation using central difference
// f'(x) ≈ [f(x+h) - f(x-h)] / 2h
// Used when analytical derivative is complex - common in real ML systems
function nonConvexGradient(x) {
    const h = 0.0001;  // Small step size for numerical differentiation
    return (nonConvexFunction(x + h) - nonConvexFunction(x - h)) / (2 * h);
}

// Canvas setup
class Canvas {
    constructor(id, type) {
        this.canvas = document.getElementById(id);
        this.ctx = this.canvas.getContext('2d');
        this.type = type;
        this.func = type === 'convex' ? convexFunction : nonConvexFunction;
        this.gradFunc = type === 'convex' ? convexGradient : nonConvexGradient;
        
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.w = rect.width;
        this.h = rect.height;
        
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
    }
    
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (e.clientX - rect.left) / this.w;
        state[this.type].x = Math.max(0.05, Math.min(0.95, x));
        state[this.type].iteration = 0;
        state[this.type].path = [];
        this.draw();
        updateStats(this.type);
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.w, this.h);
        
        // Draw function
        this.ctx.strokeStyle = this.type === 'convex' ? '#2196F3' : '#f44336';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
            const x = i / 200;
            const y = this.func(x);
            const px = x * this.w;
            const py = this.h - (y * this.h * 0.8 + this.h * 0.1);
            if (i === 0) this.ctx.moveTo(px, py);
            else this.ctx.lineTo(px, py);
        }
        this.ctx.stroke();
        
        // Draw gradient arrows
        this.ctx.strokeStyle = 'rgba(100, 100, 255, 0.4)';
        this.ctx.fillStyle = 'rgba(100, 100, 255, 0.4)';
        this.ctx.lineWidth = 2;
        for (let x = 0.1; x < 1; x += 0.1) {
            const grad = this.gradFunc(x);
            const y = this.func(x);
            const px = x * this.w;
            const py = this.h - (y * this.h * 0.8 + this.h * 0.1);
            const len = Math.min(Math.abs(grad) * 30, 30);
            const dir = grad > 0 ? 1 : -1;
            
            this.ctx.beginPath();
            this.ctx.moveTo(px, py);
            this.ctx.lineTo(px - dir * len, py);
            this.ctx.stroke();
            
            // Arrow head
            this.ctx.beginPath();
            this.ctx.moveTo(px - dir * len, py);
            this.ctx.lineTo(px - dir * len + dir * 6, py - 4);
            this.ctx.lineTo(px - dir * len + dir * 6, py + 4);
            this.ctx.closePath();
            this.ctx.fill();
        }
        
        // Draw path
        const s = state[this.type];
        if (s.path.length > 1) {
            this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            for (let i = 0; i < s.path.length; i++) {
                const x = s.path[i];
                const y = this.func(x);
                const px = x * this.w;
                const py = this.h - (y * this.h * 0.8 + this.h * 0.1);
                if (i === 0) this.ctx.moveTo(px, py);
                else this.ctx.lineTo(px, py);
            }
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        }
        
        // Draw particle
        if (s.path.length > 0 || s.iteration > 0 || s.x !== 0.15) {
            const y = this.func(s.x);
            const px = s.x * this.w;
            const py = this.h - (y * this.h * 0.8 + this.h * 0.1);
            
            // Glow
            const grad = this.ctx.createRadialGradient(px, py, 0, px, py, 15);
            grad.addColorStop(0, 'rgba(255, 50, 50, 0.8)');
            grad.addColorStop(1, 'rgba(255, 50, 50, 0)');
            this.ctx.fillStyle = grad;
            this.ctx.beginPath();
            this.ctx.arc(px, py, 15, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Particle
            this.ctx.fillStyle = '#ff3333';
            this.ctx.beginPath();
            this.ctx.arc(px, py, 8, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Highlight
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.beginPath();
            this.ctx.arc(px - 2, py - 2, 3, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
}

// Update stats
function updateStats(type) {
    const s = state[type];
    const func = type === 'convex' ? convexFunction : nonConvexFunction;
    const loss = func(s.x);
    
    document.getElementById(`${type}Iter`).textContent = s.iteration;
    document.getElementById(`${type}Loss`).textContent = loss.toFixed(4);
    document.getElementById(`${type}Pos`).textContent = s.x.toFixed(2);
}

// ========================================
// GRADIENT DESCENT ALGORITHM (Lines 159-173)
// ========================================
// This is the CORE optimization algorithm used in machine learning
function step(type) {
    const s = state[type];
    const gradFunc = type === 'convex' ? convexGradient : nonConvexGradient;
    
    // Step 1: Compute gradient (slope) at current position
    const grad = gradFunc(s.x);
    
    // Step 2: GRADIENT DESCENT UPDATE RULE
    // x_new = x_old - η * ∇f(x)
    // η (eta) = learning rate, ∇f(x) = gradient
    // Move in opposite direction of gradient (downhill)
    s.x = Math.max(0.01, Math.min(0.99, s.x - state.learningRate * grad));
    
    // Step 3: Record new position in path for visualization
    s.path.push(s.x);
    s.iteration++;
    
    // Step 4: CONVERGENCE CHECK
    // Stop when gradient is close to zero (flat region = minimum)
    if (Math.abs(grad) < 0.0001) {
        s.running = false;
    }
}

// Animation
let animationId = null;
let lastTime = 0;

function animate(time) {
    if (!state.convex.running && !state.nonConvex.running) {
        animationId = null;
        return;
    }
    
    if (time - lastTime >= state.speed) {
        if (state.convex.running) {
            step('convex');
            canvases.convex.draw();
            updateStats('convex');
        }
        if (state.nonConvex.running) {
            step('nonConvex');
            canvases.nonConvex.draw();
            updateStats('nonConvex');
        }
        lastTime = time;
    }
    
    animationId = requestAnimationFrame(animate);
}

// Initialize
const canvases = {
    convex: new Canvas('convexCanvas', 'convex'),
    nonConvex: new Canvas('nonConvexCanvas', 'nonConvex')
};

canvases.convex.draw();
canvases.nonConvex.draw();

// Event listeners
document.getElementById('learningRate').addEventListener('input', (e) => {
    state.learningRate = parseFloat(e.target.value);
    document.getElementById('lrValue').textContent = state.learningRate.toFixed(3);
});

document.getElementById('speed').addEventListener('input', (e) => {
    state.speed = parseInt(e.target.value);
    document.getElementById('speedValue').textContent = state.speed;
});

document.getElementById('startBtn').addEventListener('click', () => {
    state.convex.running = true;
    state.nonConvex.running = true;
    if (!animationId) {
        lastTime = performance.now();
        animationId = requestAnimationFrame(animate);
    }
});

document.getElementById('pauseBtn').addEventListener('click', () => {
    state.convex.running = false;
    state.nonConvex.running = false;
});

document.getElementById('resetBtn').addEventListener('click', () => {
    state.convex = { x: 0.15, iteration: 0, path: [], running: false };
    state.nonConvex = { x: 0.15, iteration: 0, path: [], running: false };
    canvases.convex.draw();
    canvases.nonConvex.draw();
    updateStats('convex');
    updateStats('nonConvex');
});

window.addEventListener('resize', () => {
    canvases.convex = new Canvas('convexCanvas', 'convex');
    canvases.nonConvex = new Canvas('nonConvexCanvas', 'nonConvex');
    canvases.convex.draw();
    canvases.nonConvex.draw();
});
