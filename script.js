/**
 * FOEZ AHMED — LEAD RTL DESIGN & VERIFICATION PORTFOLIO
 * Google Antigravity Inspired Light Theme + Reactive Circuit-Walker Engine
 */

document.addEventListener('DOMContentLoaded', () => {
  initSiliconCanvas();
  initModals();
  initContactAndCopy();
  initNavigation();
});

/* ==========================================================================
   1. SILICON CANVAS: REACTIVE OCTILINEAR CIRCUIT-WALKER (LIGHT THEME)
   ========================================================================== */
function initSiliconCanvas() {
  const canvas = document.getElementById('silicon-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let W = window.innerWidth;
  let H = window.innerHeight;
  let DPR = Math.min(window.devicePixelRatio || 1, 2);

  function resizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
  }

  resizeCanvas();
  window.addEventListener('resize', () => {
    resizeCanvas();
    if (prefersReducedMotion) renderStaticCircuit();
  });

  // 8 octilinear routing directions (0, 45, 90, ... deg)
  const dirs = [
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1]
  ];

  let walkers = [];
  let segments = [];
  let vias = [];

  const MAX_WALKERS = 65;
  const MAX_SEGMENTS = 2200;

  function pickPaletteColor() {
    const r = Math.random();
    if (r < 0.55) {
      // Google Antigravity Blue
      return {
        hue: 212 + Math.random() * 10,
        sat: 86,
        light: 50
      };
    }
    if (r < 0.85) {
      // Electric Cyan-Teal
      return {
        hue: 186 + Math.random() * 12,
        sat: 88,
        light: 42
      };
    }
    // Indigo-Violet Accent
    return {
      hue: 242 + Math.random() * 14,
      sat: 76,
      light: 56
    };
  }

  function spawn(px, py, forcedPalette, forcedDir) {
    if (walkers.length >= MAX_WALKERS) return;
    if (px === undefined || py === undefined) {
      const edge = (Math.random() * 4) | 0;
      px = edge === 0 ? 0 : edge === 1 ? W : Math.random() * W;
      py = edge === 2 ? 0 : edge === 3 ? H : Math.random() * H;
    }
    const palette = forcedPalette || pickPaletteColor();
    const d = forcedDir !== undefined ? forcedDir : (Math.random() * 8) | 0;
    walkers.push({
      x: px,
      y: py,
      d,
      life: 110 + Math.random() * 210,
      hue: palette.hue,
      sat: palette.sat,
      light: palette.light,
      step: 0
    });
  }

  // Seed initial circuit walkers across the viewport
  for (let i = 0; i < 20; i++) {
    spawn(Math.random() * W, Math.random() * H);
  }

  function stepSimulation() {
    if (walkers.length < 36 && Math.random() < 0.22) {
      spawn();
    }

    const speed = 2.2;

    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      const dir = dirs[w.d];
      const nx = w.x + dir[0] * speed;
      const ny = w.y + dir[1] * speed;

      segments.push({
        x1: w.x,
        y1: w.y,
        x2: nx,
        y2: ny,
        hue: w.hue,
        sat: w.sat,
        light: w.light,
        age: 0,
        maxAge: 58
      });

      w.x = nx;
      w.y = ny;
      w.life -= 1;
      w.step += 1;

      if (w.step > 14 && Math.random() < 0.05) {
        w.d = (w.d + (Math.random() < 0.5 ? 1 : 7)) % 8;
        w.step = 0;

        // Via dot at 45-deg bend
        vias.push({
          x: w.x,
          y: w.y,
          r: 2.2,
          hue: w.hue,
          sat: w.sat,
          light: w.light,
          age: 0,
          maxAge: 68
        });

        // Occasional orthogonal branch
        if (Math.random() < 0.18 && walkers.length < MAX_WALKERS) {
          walkers.push({
            x: w.x,
            y: w.y,
            d: (w.d + 2) % 8,
            life: w.life * 0.6,
            hue: w.hue,
            sat: w.sat,
            light: w.light,
            step: 0
          });
        }
      }

      if (w.life <= 0) {
        vias.push({
          x: w.x,
          y: w.y,
          r: 3.1,
          hue: w.hue,
          sat: w.sat,
          light: w.light,
          age: 0,
          maxAge: 72
        });
      }
    }

    walkers = walkers.filter(
      (w) =>
        w.life > 0 && w.x > -24 && w.x < W + 24 && w.y > -24 && w.y < H + 24
    );

    if (segments.length > MAX_SEGMENTS) {
      segments = segments.slice(segments.length - MAX_SEGMENTS);
    }

    // Age and prune expired segments & via nodes
    let sWrite = 0;
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      s.age += 1;
      if (s.age < s.maxAge) {
        segments[sWrite++] = s;
      }
    }
    segments.length = sWrite;

    let vWrite = 0;
    for (let i = 0; i < vias.length; i++) {
      const v = vias[i];
      v.age += 1;
      if (v.age < v.maxAge) {
        vias[vWrite++] = v;
      }
    }
    vias.length = vWrite;
  }

  function drawScene() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';

    // Draw fading trace segments (soft halo + crisp core, zero ghost residue)
    for (let i = 0; i < segments.length; i++) {
      const s = segments[i];
      const fade = Math.pow(1 - s.age / s.maxAge, 1.8);

      ctx.strokeStyle = `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${(0.14 * fade).toFixed(3)})`;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      ctx.strokeStyle = `hsla(${s.hue}, ${s.sat}%, ${s.light}%, ${(0.56 * fade).toFixed(3)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }

    // Draw fading via pads
    for (let i = 0; i < vias.length; i++) {
      const v = vias[i];
      const fade = Math.pow(1 - v.age / v.maxAge, 1.8);

      ctx.fillStyle = `hsla(${v.hue}, ${v.sat}%, ${v.light}%, ${(0.18 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `hsla(${v.hue}, ${v.sat}%, ${v.light}%, ${(0.78 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw luminous leading head dot for each active walker
    for (let i = 0; i < walkers.length; i++) {
      const w = walkers[i];
      ctx.fillStyle = `hsla(${w.hue}, ${w.sat}%, ${w.light}%, 0.9)`;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function renderStaticCircuit() {
    walkers = [];
    segments = [];
    vias = [];
    for (let i = 0; i < 20; i++) {
      spawn(Math.random() * W, Math.random() * H);
    }
    for (let f = 0; f < 55; f++) {
      stepSimulation();
    }
    drawScene();
  }

  if (prefersReducedMotion) {
    renderStaticCircuit();
    return;
  }

  // Cursor Reactivity: moving cursor spawns traces from pointer
  let lastMoveSpawn = 0;
  window.addEventListener(
    'mousemove',
    (e) => {
      const now = performance.now();
      if (now - lastMoveSpawn < 18) return;
      if (Math.random() < 0.38) {
        lastMoveSpawn = now;
        spawn(e.clientX, e.clientY);
      }
    },
    { passive: true }
  );

  // Tactile click micro-burst: alternating blue and cyan octilinear traces
  window.addEventListener('click', (e) => {
    const blue = { hue: 215, sat: 86, light: 50 };
    const cyan = { hue: 188, sat: 88, light: 42 };
    const baseDir = (Math.random() * 8) | 0;
    spawn(e.clientX, e.clientY, blue, baseDir);
    spawn(e.clientX, e.clientY, cyan, (baseDir + 2) % 8);
    spawn(e.clientX, e.clientY, blue, (baseDir + 4) % 8);
    spawn(e.clientX, e.clientY, cyan, (baseDir + 6) % 8);
  });

  function tick() {
    stepSimulation();
    drawScene();
    requestAnimationFrame(tick);
  }

  tick();
}

/* ==========================================================================
   2. PROJECT DETAILS MODAL & DATA
   ========================================================================== */
const projectDetails = {
  'rv64-soc': {
    title: 'Quad-Core RV64GV SoC Architecture & Tape-Out',
    badge: '12nm TSMC Tape-Out • 1.5 GHz Target',
    tags: ['RISC-V', '12nm ASIC', 'AMBA AXI4', 'L1/L2 Caches', 'Assembly/C Testing'],
    content: `
      <h4>Architecture Specification & Leadership</h4>
      <p>Served as the Technical Lead for the architecture and system-level verification of a 4× RV64GV multi-core SoC taped out at TSMC 12nm, targeting a 1.5 GHz operational clock frequency. Led a cross-functional team of 30+ engineers (10–12 RTL design, 16–20 verification, ~5 firmware engineers) working with a California-based fabless semiconductor client.</p>
      
      <h4>Hierarchical Interconnect Partitioning</h4>
      <p>Co-proposed and architected the strategic partitioning of the AXI fabric into two separate, optimized routing sub-networks:</p>
      <ul>
        <li><strong>Low-Latency High-Bandwidth Compute Fabric:</strong> Dedicated to core L1 caches, shared 2MB L2 cache, and Memory controllers with concurrent out-of-order transaction pipelining.</li>
        <li><strong>System Peripheral Network:</strong> Isolated low-frequency traffic (UART, SPI, I2C, I2S) preventing head-of-line blocking on compute streams.</li>
      </ul>
      <p>Resolved AXI ID-width compounding across hierarchical crossbars by specifying precision ID-width converters and revalidating transaction determinism.</p>

      <h4>Verification Methodology & Coverage</h4>
      <p>Designed a rigorous multi-tier testing pipeline combining assembly instructions and C execution benchmarks:</p>
      <ul>
        <li><strong>Per-Core ISA Functional:</strong> ~100% functional coverage on all supported RV64GV extensions.</li>
        <li><strong>Interconnect & Routing:</strong> ~95% functional coverage verifying simultaneous multi-master contention.</li>
        <li><strong>Stress & Benchmarks:</strong> Floating-point matrix multiplication and cache eviction stress under maximum memory traffic.</li>
      </ul>
    `
  },
  'axi-vip': {
    title: 'Class-Based AMBA AXI4 Master & Slave VIP',
    badge: 'Verification IP • SystemVerilog',
    tags: ['SystemVerilog', 'SVA Assertions', 'VIP', 'Functional Coverage', 'QoS'],
    content: `
      <h4>Protocol Compliance Engine</h4>
      <p>Designed and verified an enterprise-grade, class-based SystemVerilog AMBA AXI4 Master and Slave Verification IP (VIP) capable of protocol compliance checking for multi-gigahertz SoC interconnects.</p>

      <h4>Key Architectural Capabilities</h4>
      <ul>
        <li><strong>Concurrent Bidirectional Transactions:</strong> Simultaneous independent read (AR/R) and write (AW/W/B) channel scheduling.</li>
        <li><strong>Full Burst Support:</strong> FIXED, INCR, and WRAP burst modes with arbitrary beat lengths (up to 256 beats) and byte strobes.</li>
        <li><strong>Exclusive Access & QoS:</strong> Support for locked/exclusive read-modify-write memory primitives and Quality-of-Service transaction priority ordering.</li>
        <li><strong>SystemVerilog Assertions (SVA):</strong> Hundreds of formal assertions validating handshakes (e.g. VALID before READY stability, zero-cycle stall behaviors).</li>
      </ul>

      <h4>Portability & UVM Compatibility</h4>
      <p>Engineered using clean driver/monitor/sequencer interface abstractions, enabling drop-in adoption both in standalone testbenches and full UVM regression suites across numerous commercial tape-outs.</p>
    `
  },
  'coherent-cache': {
    title: 'Custom Directory-Based Coherent Cache Protocol',
    badge: 'Cache Subsystem • Memory Hierarchy',
    tags: ['Cache Coherence', 'Directory Protocol', 'SRAM Macros', 'Formal Verification'],
    content: `
      <h4>Protocol Definition & Microarchitecture</h4>
      <p>Owned the specification, microarchitecture, and verification of a proprietary directory-based cache coherence protocol designed for multi-core RISC-V compute nodes.</p>

      <h4>Hardware Design Highlights</h4>
      <ul>
        <li><strong>Associativity:</strong> 4-way set associative private L1 caches featuring foundry dual-port memory macros.</li>
        <li><strong>Logical Ownership Tracking:</strong> A centralized hardware directory tracking sharing vectors and exclusive dirty ownership without physical address partitioning.</li>
        <li><strong>Eviction & Write-Back:</strong> Atomic write-back channels ensuring consistency under heavy simultaneous bus snooping.</li>
      </ul>

      <h4>Verification Architecture</h4>
      <p>Built a dedicated multi-node testbench simulating race conditions, false sharing, dirty line invalidation collisions, and memory ordering guarantees under randomized stress workloads.</p>
    `
  },
  'squared-studio': {
    title: 'Squared Studio Open Hardware Library & Educational Platform',
    badge: 'Founder & Maintainer • Open Source',
    tags: ['Open Source', 'SystemVerilog', 'RISC-V ALU', 'Community Mentorship'],
    content: `
      <h4>Open Silicon Initiative</h4>
      <p>Founded and maintained <strong>Squared Studio</strong> (squared-studio.cc), an open-source hardware initiative dedicated to democratizing advanced digital design and RTL verification methodologies.</p>

      <h4>Open-Source Repositories & Modules</h4>
      <ul>
        <li><strong>squared-studio/common:</strong> A curated library of production-quality SystemVerilog design primitives, including parameterized synchronous/asynchronous FIFOs, round-robin arbiters, and clock domain crossing (CDC) synchronizers.</li>
        <li><strong>RISC-V Computational IP:</strong> Parameterized RV32/RV64 arithmetic logic units (ALU) organized cleanly by opcode decode slices, designed for synthesis compatibility.</li>
        <li><strong>Community Mentorship:</strong> Guiding hundreds of hardware engineering students and engineers through RTL code reviews, verification challenges, and modern open-source toolchains.</li>
      </ul>
      <p>Visit: <a href="https://squared-studio.cc" target="_blank" rel="noopener noreferrer" style="color:var(--google-blue); font-weight:600;">squared-studio.cc</a> and <a href="https://github.com/foez-ahmed" target="_blank" rel="noopener noreferrer" style="color:var(--google-blue); font-weight:600;">github.com/foez-ahmed</a></p>
    `
  },
  'memory-controller': {
    title: 'Custom High-Bandwidth Memory Controller Microarchitecture',
    badge: 'ADN Semiconductors • Technical Lead',
    tags: ['Memory Subsystem', 'AXI Integration', 'Command Queue', 'Technical Direction'],
    content: `
      <h4>High-Performance Memory Controller Subsystem</h4>
      <p>Leading the architectural definition and AXI interconnect integration for a custom high-throughput Memory controller at <strong>ADN Semiconductors</strong>, providing technical leadership to a ~50-engineer organization.</p>

      <h4>Microarchitectural Innovations</h4>
      <ul>
        <li><strong>Out-of-Order Command Scheduling:</strong> Bank-conflict reduction algorithms maximizing row-buffer hits and reducing read/write turnaround stalls.</li>
        <li><strong>High-Speed AXI Interconnect Interface:</strong> Native 64-bit and 128-bit AXI4 slave ports with intelligent burst slicing and pipelined response generators.</li>
        <li><strong>Power & Refresh Management:</strong> Dynamic auto-refresh interleaving preserving low-latency access for real-time compute bursts.</li>
      </ul>
    `
  },
  'fpga-emulation': {
    title: 'Multi-FPGA Partitioning & Host Co-Emulation Framework',
    badge: 'Multi-FPGA • Hardware Emulation',
    tags: ['Xilinx Vivado', 'Host Shared Memory', 'FPGA Emulation', 'Pre-Silicon Validation'],
    content: `
      <h4>Over-Capacity SoC Emulation</h4>
      <p>Engineered an advanced multi-FPGA emulation framework for high-complexity SoC designs that exceeded the logic gate capacity of a single monolithic FPGA device.</p>

      <h4>Technical Implementation</h4>
      <ul>
        <li><strong>Partitioning:</strong> Segmented CPU compute clusters and memory controllers across dual high-density Xilinx Virtex UltraScale+ FPGA boards.</li>
        <li><strong>Virtual Inter-FPGA Communication:</strong> Developed a cycle-synchronized transport layer operating over shared host workstation memory, eliminating hardware cable pin bottlenecks.</li>
        <li><strong>Zero-Deadlock Validation:</strong> Executed bootrom and Linux kernel boot sequences in pre-silicon emulation, identifying subtle clock-domain race conditions prior to mask fabrication.</li>
      </ul>
    `
  }
};

function openProjectModal(projectId) {
  const modal = document.getElementById('project-modal');
  const content = document.getElementById('modal-content');
  const data = projectDetails[projectId];
  if (!modal || !content || !data) return;

  const tagsHtml = data.tags.map((t) => `<span class="chip-tag">${t}</span>`).join('');

  content.innerHTML = `
    <div class="pill-tag pill-tag-blue" style="margin-bottom:0.75rem;">${data.badge}</div>
    <h2>${data.title}</h2>
    <div style="display:flex; flex-wrap:wrap; gap:0.4rem; margin:1rem 0 1.5rem 0;">${tagsHtml}</div>
    <div>${data.content}</div>
  `;

  modal.classList.add('active');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function initModals() {
  const projectModal = document.getElementById('project-modal');
  const projectCloseBtn = document.getElementById('modal-close');

  function closeProjectModal() {
    if (projectModal) {
      projectModal.classList.remove('active');
      projectModal.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
  }

  if (projectCloseBtn) projectCloseBtn.addEventListener('click', closeProjectModal);

  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) closeProjectModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProjectModal();
  });
}

/* ==========================================================================
   3. CONTACT FORM, COPY EMAIL, AND TOASTS
   ========================================================================== */
function initContactAndCopy() {
  const copyBtn = document.getElementById('copy-email-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const email = 'foez.official@gmail.com';
      navigator.clipboard
        .writeText(email)
        .then(() => {
          showToast('Email address copied to clipboard!');
        })
        .catch(() => {
          showToast('Direct: foez.official@gmail.com');
        });
    });
  }

  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('form-name').value;
      const email = document.getElementById('form-email').value;
      const topic = document.getElementById('form-topic').value;
      const msg = document.getElementById('form-message').value;

      const subject = encodeURIComponent(
        `[Inquiry // ${topic.toUpperCase()}] From ${name}`
      );
      const body = encodeURIComponent(
        `Sender: ${name} (${email})\n\nMessage:\n${msg}`
      );

      showToast('Opening your default mail client...');
      setTimeout(() => {
        window.location.href = `mailto:foez.official@gmail.com?subject=${subject}&body=${body}`;
      }, 700);
    });
  }
}

function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4285f4" stroke-width="2.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/* ==========================================================================
   4. NAVIGATION & SCROLL OBSERVER
   ========================================================================== */
function initNavigation() {
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    if (!header) return;
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !expanded);
      navMenu.classList.toggle('active');
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active section scroll spy
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 130;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  });
}
