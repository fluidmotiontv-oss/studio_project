/**
 * Enigma Pipeline Node Graph Canvas Visualizer
 * Renders nodes, data connections, flowing signal particles, and active node status.
 */

export class PipelineGraph {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.velocity = 5;
    this.particles = [];
    this.animationId = null;

    this.nodes = [
      { id: 'ingress', name: 'Ingress Buffer', x: 0.1, y: 0.5, color: '#38bdf8', active: true, count: 0 },
      { id: 'plugboard_in', name: 'Plugboard In', x: 0.25, y: 0.5, color: '#f59e0b', active: false },
      { id: 'rotor1', name: 'Fast Rotor (I)', x: 0.38, y: 0.35, color: '#10b981', active: false },
      { id: 'rotor2', name: 'Mid Rotor (II)', x: 0.50, y: 0.35, color: '#10b981', active: false },
      { id: 'rotor3', name: 'Slow Rotor (III)', x: 0.62, y: 0.35, color: '#10b981', active: false },
      { id: 'reflector', name: 'Reflector (UKW)', x: 0.75, y: 0.5, color: '#8b5cf6', active: false },
      { id: 'plugboard_out', name: 'Plugboard Out', x: 0.88, y: 0.5, color: '#f59e0b', active: false },
      { id: 'telemetry', name: 'Telemetry Engine', x: 0.50, y: 0.8, color: '#06b6d4', active: true },
      { id: 'egress', name: 'Egress Buffer', x: 0.96, y: 0.5, color: '#10b981', active: true, count: 0 }
    ];

    this.connections = [
      { from: 'ingress', to: 'plugboard_in' },
      { from: 'plugboard_in', to: 'rotor1' },
      { from: 'rotor1', to: 'rotor2' },
      { from: 'rotor2', to: 'rotor3' },
      { from: 'rotor3', to: 'reflector' },
      { from: 'reflector', to: 'rotor3' },
      { from: 'rotor3', to: 'telemetry' },
      { from: 'plugboard_out', to: 'egress' }
    ];

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.startLoop();
  }

  setVelocity(vel) {
    this.velocity = vel;
  }

  updateNodeNames(r1, r2, r3, ref) {
    const nodeR1 = this.nodes.find(n => n.id === 'rotor1');
    const nodeR2 = this.nodes.find(n => n.id === 'rotor2');
    const nodeR3 = this.nodes.find(n => n.id === 'rotor3');
    const nodeRef = this.nodes.find(n => n.id === 'reflector');

    if (nodeR1) nodeR1.name = `Fast (${r1})`;
    if (nodeR2) nodeR2.name = `Mid (${r2})`;
    if (nodeR3) nodeR3.name = `Slow (${r3})`;
    if (nodeRef) nodeRef.name = `Reflector (${ref})`;
  }

  resizeCanvas() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    this.width = parent.clientWidth;
    this.height = parent.clientHeight;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  pulseSignal() {
    // Add new particle from ingress to plugboard
    const ingress = this.nodes.find(n => n.id === 'ingress');
    const plugIn = this.nodes.find(n => n.id === 'plugboard_in');

    if (ingress && plugIn) {
      this.particles.push({
        x: ingress.x * this.width,
        y: ingress.y * this.height,
        targetX: plugIn.x * this.width,
        targetY: plugIn.y * this.height,
        progress: 0,
        color: '#10b981'
      });
    }
  }

  startLoop() {
    const animate = () => {
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.drawConnections();
      this.drawNodes();
      this.updateAndDrawParticles();
      this.animationId = requestAnimationFrame(animate);
    };
    animate();
  }

  drawConnections() {
    this.ctx.lineWidth = 2;
    for (const conn of this.connections) {
      const n1 = this.nodes.find(n => n.id === conn.from);
      const n2 = this.nodes.find(n => n.id === conn.to);
      if (!n1 || !n2) continue;

      const x1 = n1.x * this.width;
      const y1 = n1.y * this.height;
      const x2 = n2.x * this.width;
      const y2 = n2.y * this.height;

      const grad = this.ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, n1.color + '66');
      grad.addColorStop(1, n2.color + '66');

      this.ctx.strokeStyle = grad;
      this.ctx.beginPath();
      this.ctx.moveTo(x1, y1);
      this.ctx.lineTo(x2, y2);
      this.ctx.stroke();
    }
  }

  drawNodes() {
    for (const node of this.nodes) {
      const nx = node.x * this.width;
      const ny = node.y * this.height;

      // Glow effect
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = node.color;

      // Circle node
      this.ctx.fillStyle = '#0f172a';
      this.ctx.strokeStyle = node.color;
      this.ctx.lineWidth = 2.5;

      this.ctx.beginPath();
      this.ctx.arc(nx, ny, 16, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.shadowBlur = 0;

      // Inner dot
      this.ctx.fillStyle = node.color;
      this.ctx.beginPath();
      this.ctx.arc(nx, ny, 5, 0, Math.PI * 2);
      this.ctx.fill();

      // Label text
      this.ctx.fillStyle = '#f8fafc';
      this.ctx.font = '600 11px Inter, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(node.name, nx, ny + 32);
    }
  }

  updateAndDrawParticles() {
    const speed = (this.velocity / 100) * 0.05 + 0.005;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.progress += speed;

      if (p.progress >= 1) {
        this.particles.splice(i, 1);
        continue;
      }

      const currX = p.x + (p.targetX - p.x) * p.progress;
      const currY = p.y + (p.targetY - p.y) * p.progress;

      this.ctx.fillStyle = p.color;
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = p.color;
      this.ctx.beginPath();
      this.ctx.arc(currX, currY, 4, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }

    // Auto generate background particles
    if (Math.random() < 0.1) {
      const randomConn = this.connections[Math.floor(Math.random() * this.connections.length)];
      const n1 = this.nodes.find(n => n.id === randomConn.from);
      const n2 = this.nodes.find(n => n.id === randomConn.to);
      if (n1 && n2) {
        this.particles.push({
          x: n1.x * this.width,
          y: n1.y * this.height,
          targetX: n2.x * this.width,
          targetY: n2.y * this.height,
          progress: 0,
          color: n1.color
        });
      }
    }
  }
}
