(() => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ========================================================================
     1. HEADER SCROLL & MOBILE NAVIGATION
     ======================================================================== */
  const header = document.getElementById("site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* ========================================================================
     2. MICROSTRUCTURE COMPARISON CANVAS (Conventional Minced vs EVERMEAT 3D)
     ======================================================================== */
  const microCanvas = document.getElementById("micro-canvas");
  const microCtx = microCanvas ? microCanvas.getContext("2d") : null;
  const compareSlider = document.getElementById("compare-slider");
  const comparePercent = document.getElementById("compare-percent");
  const compareButtons = document.querySelectorAll("[data-compare-mode]");
  const microSliderWrap = document.getElementById("micro-slider-wrap");
  const microLabels = document.getElementById("micro-labels");

  let compareMode = "split"; // 'split' | 'conventional' | 'evermeat'
  let splitRatio = 0.5;
  let microTime = 0;

  // Deterministic pseudo-random generator for stable organic particles
  const mulberry32 = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const buildMincedParticles = () => {
    const rand = mulberry32(4219);
    const items = [];
    for (let i = 0; i < 340; i++) {
      const kind = rand();
      items.push({
        x: rand() * 640,
        y: rand() * 460,
        rx: 5 + rand() * 14,
        ry: 4 + rand() * 11,
        angle: rand() * Math.PI * 2,
        type: kind < 0.62 ? "protein" : kind < 0.82 ? "bind" : "lipid",
        phase: rand() * Math.PI * 2,
      });
    }
    return items;
  };

  const mincedParticles = buildMincedParticles();

  const drawConventional = (ctx, w, h, t) => {
    ctx.fillStyle = "#2b1917";
    ctx.fillRect(0, 0, w, h);

    // Subtle grainy binder background
    for (let i = 0; i < mincedParticles.length; i++) {
      const p = mincedParticles[i];
      const wobble = prefersReducedMotion ? 0 : Math.sin(t * 0.8 + p.phase) * 0.9;
      ctx.save();
      ctx.translate(p.x + wobble, p.y);
      ctx.rotate(p.angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
      if (p.type === "protein") {
        ctx.fillStyle = "rgba(155, 58, 52, 0.86)";
      } else if (p.type === "bind") {
        ctx.fillStyle = "rgba(92, 54, 49, 0.75)";
      } else {
        ctx.fillStyle = "rgba(227, 212, 186, 0.65)";
      }
      ctx.fill();
      ctx.restore();
    }

    // Air pockets / unstructured gaps
    ctx.strokeStyle = "rgba(20, 12, 11, 0.35)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 28; i++) {
      const x = ((i * 73) % (w - 40)) + 20;
      const y = ((i * 113) % (h - 40)) + 20;
      ctx.beginPath();
      ctx.arc(x, y, 5 + (i % 5), 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  const drawEvermeatMicro = (ctx, w, h, t) => {
    ctx.fillStyle = "#3a1213";
    ctx.fillRect(0, 0, w, h);

    // Aligned parallel muscle fiber bundles (고기의 결)
    const strandCount = 34;
    const spacing = h / strandCount;
    for (let i = -2; i < strandCount + 2; i++) {
      const baseY = i * spacing;
      const isMarblingBand = i % 6 === 2 || i % 11 === 7;
      const phaseShift = prefersReducedMotion ? 0 : Math.sin(t * 1.1 + i * 0.35) * 1.4;

      ctx.beginPath();
      for (let x = 0; x <= w; x += 18) {
        const wave =
          Math.sin(x * 0.014 + i * 0.25) * 6.5 +
          Math.cos(x * 0.031 - i * 0.18) * 2.4 +
          phaseShift;
        const y = baseY + wave;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }

      if (isMarblingBand) {
        // Plant-lipid marbling ribbon interwoven between muscle fibers
        ctx.strokeStyle = "rgba(239, 226, 202, 0.9)";
        ctx.lineWidth = 5.4;
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 248, 236, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
      } else {
        // Dense aligned protein fiber strand
        const shade = i % 2 === 0 ? "rgba(181, 49, 46, 0.92)" : "rgba(148, 34, 34, 0.92)";
        ctx.strokeStyle = shade;
        ctx.lineWidth = spacing * 0.72;
        ctx.stroke();

        // Fine myofibril highlight line
        ctx.strokeStyle = "rgba(234, 128, 118, 0.24)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    // Secondary branching marbling capillaries (natural intramuscular harmony)
    ctx.strokeStyle = "rgba(241, 229, 206, 0.72)";
    ctx.lineWidth = 2.1;
    for (let k = 0; k < 7; k++) {
      const sx = 60 + k * 88;
      const sy = 55 + ((k * 97) % (h - 110));
      ctx.beginPath();
      ctx.moveTo(sx - 30, sy - 16);
      ctx.bezierCurveTo(sx + 5, sy - 4, sx + 12, sy + 20, sx + 54, sy + 28);
      ctx.stroke();
    }
  };

  const renderMicro = () => {
    if (!microCtx || !microCanvas) return;
    const w = microCanvas.width;
    const h = microCanvas.height;

    if (compareMode === "conventional") {
      drawConventional(microCtx, w, h, microTime);
    } else if (compareMode === "evermeat") {
      drawEvermeatMicro(microCtx, w, h, microTime);
    } else {
      const splitX = Math.round(w * splitRatio);
      microCtx.save();
      microCtx.beginPath();
      microCtx.rect(0, 0, splitX, h);
      microCtx.clip();
      drawConventional(microCtx, w, h, microTime);
      microCtx.restore();

      microCtx.save();
      microCtx.beginPath();
      microCtx.rect(splitX, 0, w - splitX, h);
      microCtx.clip();
      drawEvermeatMicro(microCtx, w, h, microTime);
      microCtx.restore();

      // Divider hairline
      microCtx.strokeStyle = "#f4efe6";
      microCtx.lineWidth = 2;
      microCtx.beginPath();
      microCtx.moveTo(splitX, 0);
      microCtx.lineTo(splitX, h);
      microCtx.stroke();

      // Handle pill
      microCtx.fillStyle = "#151211";
      microCtx.strokeStyle = "#e8dbc5";
      microCtx.lineWidth = 2;
      microCtx.beginPath();
      microCtx.arc(splitX, h / 2, 16, 0, Math.PI * 2);
      microCtx.fill();
      microCtx.stroke();

      // Left/right arrows inside handle
      microCtx.strokeStyle = "#e8dbc5";
      microCtx.lineWidth = 1.6;
      microCtx.beginPath();
      microCtx.moveTo(splitX - 4, h / 2 - 4);
      microCtx.lineTo(splitX - 8, h / 2);
      microCtx.lineTo(splitX - 4, h / 2 + 4);
      microCtx.moveTo(splitX + 4, h / 2 - 4);
      microCtx.lineTo(splitX + 8, h / 2);
      microCtx.lineTo(splitX + 4, h / 2 + 4);
      microCtx.stroke();
    }
  };

  if (compareSlider) {
    compareSlider.addEventListener("input", () => {
      splitRatio = Number(compareSlider.value) / 100;
      if (comparePercent) comparePercent.textContent = `${compareSlider.value}%`;
      renderMicro();
    });
  }

  compareButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      compareMode = btn.dataset.compareMode || "split";
      compareButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (microSliderWrap) {
        microSliderWrap.style.display = compareMode === "split" ? "block" : "none";
      }
      if (microLabels) {
        const leftTag = microLabels.querySelector(".micro-tag-left");
        const rightTag = microLabels.querySelector(".micro-tag-right");
        if (leftTag) leftTag.style.visibility = compareMode === "evermeat" ? "hidden" : "visible";
        if (rightTag) rightTag.style.visibility = compareMode === "conventional" ? "hidden" : "visible";
      }
      renderMicro();
    });
  });

  /* ========================================================================
     3. INTERACTIVE 3D DUAL-NOZZLE EXTRUSION SIMULATOR
     ======================================================================== */
  const printerCanvas = document.getElementById("printer-canvas");
  const pCtx = printerCanvas ? printerCanvas.getContext("2d") : null;

  const marblingRange = document.getElementById("marbling-range");
  const marblingValue = document.getElementById("marbling-value");
  const densityRange = document.getElementById("density-range");
  const densityValue = document.getElementById("density-value");
  const simLayerReadout = document.getElementById("sim-layer-readout");
  const simRatioReadout = document.getElementById("sim-ratio-readout");
  const simStatusText = document.getElementById("sim-status-text");
  const simStatusDot = document.getElementById("sim-status-dot");
  const simRecipeNote = document.getElementById("sim-recipe-note");
  const simToggleBtn = document.getElementById("sim-toggle-btn");
  const simResetBtn = document.getElementById("sim-reset-btn");
  const presetBtns = document.querySelectorAll("[data-preset]");
  const simViewTabs = document.querySelectorAll("[data-sim-view]");

  const PRESETS = {
    striploin: {
      name: "채끝 등심",
      marbling: 22,
      density: 2,
      note: "균일한 직선 근섬유 다발 사이에 고르게 퍼진 마블링 채널을 배치해, 스테이크로 구웠을 때 씹는 맛과 육즙의 균형을 유지합니다.",
    },
    ribeye: {
      name: "꽃등심",
      marbling: 32,
      density: 1,
      note: "풍부한 지방 마블링 포켓을 다층 교차 경로로 설계해, 고온 시어링 시 부드럽게 녹아드는 깊은 풍미를 구현합니다.",
    },
    tenderloin: {
      name: "안심",
      marbling: 10,
      density: 3,
      note: "초미세 직렬 근섬유를 촘촘하게 적층하고 최소한의 지방 결을 배치해, 지방 부담 없이 부드럽게 풀리는 식감을 완성합니다.",
    },
  };

  const DENSITY_LABELS = {
    1: "부드러운 결",
    2: "표준 결",
    3: "탄탄한 결",
  };

  const simState = {
    marbling: 22,
    density: 2,
    totalLayers: 36,
    currentLayer: 16,
    passProgress: 0.45, // Start mid-build so layered fibers & marbling are immediately legible
    isPlaying: !prefersReducedMotion,
    view: "extrude", // 'extrude' | 'slice'
    finishedPause: 0,
  };

  if (prefersReducedMotion) {
    simState.currentLayer = simState.totalLayers;
    simState.passProgress = 1;
  }

  const updateSimReadouts = () => {
    const lipid = simState.marbling;
    const protein = 100 - lipid;
    if (marblingValue) marblingValue.textContent = `${lipid}%`;
    if (densityValue) densityValue.textContent = DENSITY_LABELS[simState.density] || "표준 결";
    if (simRatioReadout) simRatioReadout.textContent = `PROTEIN ${protein}% · LIPID ${lipid}%`;
    const dispLayer = Math.min(simState.totalLayers, Math.max(1, simState.currentLayer + 1));
    if (simLayerReadout) {
      simLayerReadout.textContent = `LAYER ${String(dispLayer).padStart(2, "0")} / ${simState.totalLayers}`;
    }
    if (simStatusText) {
      simStatusText.textContent = simState.isPlaying
        ? simState.view === "slice"
          ? "CROSS-SECTION INSPECT"
          : "PRINTING ACTIVE"
        : "PAUSED";
    }
    if (simStatusDot) {
      simStatusDot.classList.toggle("is-paused", !simState.isPlaying);
    }
    if (simToggleBtn) {
      const span = simToggleBtn.querySelector("span");
      if (span) span.textContent = simState.isPlaying ? "일시정지" : "적층 재생";
    }
  };

  // Organic steak contour profile width per normalized layer (0 bottom -> 1 top)
  const getSteakWidthAt = (layerNorm) => {
    const base = 470;
    const swell = Math.sin(layerNorm * Math.PI) * 38;
    return base + swell;
  };

  // Determine whether a segment along a layer is lipid marbling vs protein fiber
  const isLipidSegment = (layerIdx, segIdx, marblingPct, densityLevel) => {
    const freq = densityLevel === 3 ? 0.58 : densityLevel === 1 ? 0.34 : 0.46;
    const field =
      Math.sin(segIdx * freq + layerIdx * 0.42) * 0.45 +
      Math.cos(segIdx * 0.23 - layerIdx * 0.65) * 0.35 +
      Math.sin((segIdx + layerIdx * 1.4) * 0.31) * 0.2;
    // Map marblingPct (8..38) to threshold
    const threshold = 1.0 - (marblingPct / 100) * 2.15;
    return field > threshold;
  };

  const drawExtrudeView = (ctx, w, h) => {
    ctx.fillStyle = "#120e0d";
    ctx.fillRect(0, 0, w, h);

    // Subtle engineering coordinate grid
    ctx.strokeStyle = "rgba(232, 219, 197, 0.045)";
    ctx.lineWidth = 1;
    for (let x = 40; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 40; y < h; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Chilled brushed stainless-steel build plate (isometric trapezoid)
    const plateY = 432;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(118, plateY);
    ctx.lineTo(742, plateY);
    ctx.lineTo(796, plateY + 46);
    ctx.lineTo(64, plateY + 46);
    ctx.closePath();
    const plateGrad = ctx.createLinearGradient(0, plateY, 0, plateY + 46);
    plateGrad.addColorStop(0, "#3b3533");
    plateGrad.addColorStop(1, "#221e1d");
    ctx.fillStyle = plateGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(232, 219, 197, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Draw stacked meat layers from bottom (0) up to currentLayer
    const layerHeight = 6.2;
    const segmentsPerLayer = 44;
    const baseY = plateY + 6;

    const layersToDraw = Math.min(simState.totalLayers, simState.currentLayer + 1);
    let activeHeadX = w / 2;
    let activeHeadY = baseY - layersToDraw * layerHeight;
    let activeNozzleType = "protein";

    for (let l = 0; l < layersToDraw; l++) {
      const layerNorm = l / simState.totalLayers;
      const layerW = getSteakWidthAt(layerNorm);
      const startX = (w - layerW) / 2;
      const y = baseY - l * layerHeight;
      const segW = layerW / segmentsPerLayer;

      const isCurrent = l === simState.currentLayer && simState.currentLayer < simState.totalLayers;
      const maxSeg = isCurrent ? Math.floor(simState.passProgress * segmentsPerLayer) : segmentsPerLayer;
      const reverseDir = l % 2 === 1;

      for (let s = 0; s < maxSeg; s++) {
        const segIdx = reverseDir ? segmentsPerLayer - 1 - s : s;
        const x = startX + segIdx * segW;
        const lipid = isLipidSegment(l, segIdx, simState.marbling, simState.density);

        // Slight organic wave along the horizontal fiber strand
        const waveY = Math.sin(segIdx * 0.22 + l * 0.15) * 1.4;
        const isEdge = segIdx === 0 || segIdx === segmentsPerLayer - 1;

        ctx.beginPath();
        ctx.roundRect(
          x - 0.6,
          y - layerHeight + waveY,
          segW + 1.4,
          layerHeight + 0.5,
          isEdge ? 3 : 1.5
        );

        if (lipid) {
          ctx.fillStyle = l % 2 === 0 ? "#efe1c7" : "#e2d0b1";
        } else {
          // Vary protein strand richness slightly by density & depth
          const depthTint = Math.floor((l / simState.totalLayers) * 18);
          ctx.fillStyle =
            segIdx % 3 === 0
              ? `rgb(${156 + depthTint}, ${38 + Math.floor(depthTint / 3)}, ${38 + Math.floor(depthTint / 3)})`
              : `rgb(${132 + depthTint}, ${28 + Math.floor(depthTint / 3)}, ${30 + Math.floor(depthTint / 3)})`;
        }
        ctx.fill();

        // Subtle fiber striation highlight on top of strand
        if (!lipid && s % 2 === 0) {
          ctx.fillStyle = "rgba(255, 196, 186, 0.11)";
          ctx.fillRect(x, y - layerHeight + waveY + 0.6, segW, 1.1);
        }

        if (isCurrent && s === maxSeg - 1) {
          activeHeadX = x + segW / 2;
          activeHeadY = y - layerHeight + waveY;
          activeNozzleType = lipid ? "lipid" : "protein";
        }
      }
    }

    // Draw top gantry rail + Dual-Nozzle Print Head
    const gantryY = Math.max(54, activeHeadY - 122);

    // Horizontal CNC rail
    ctx.fillStyle = "#2b2625";
    ctx.fillRect(72, gantryY - 16, w - 144, 14);
    ctx.strokeStyle = "rgba(232, 219, 197, 0.22)";
    ctx.lineWidth = 1;
    ctx.strokeRect(72, gantryY - 16, w - 144, 14);

    // Carriage body
    const headX = Math.max(150, Math.min(w - 150, activeHeadX));
    ctx.fillStyle = "#3f3937";
    ctx.strokeStyle = "rgba(232, 219, 197, 0.34)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(headX - 42, gantryY - 24, 84, 58, 6);
    ctx.fill();
    ctx.stroke();

    // Dual cartridge indicators inside carriage (Protein Red / Lipid Ivory)
    ctx.fillStyle = "#a62626";
    ctx.fillRect(headX - 24, gantryY - 12, 16, 30);
    ctx.fillStyle = "#e8dbc5";
    ctx.fillRect(headX + 8, gantryY - 12, 16, 30);

    // Nozzle A (Protein) & Nozzle B (Lipid) stainless tips
    const drawNozzleTip = (nx, isActive, beadColor) => {
      ctx.fillStyle = isActive ? "#d9cfc6" : "#786f6a";
      ctx.beginPath();
      ctx.moveTo(nx - 7, gantryY + 34);
      ctx.lineTo(nx + 7, gantryY + 34);
      ctx.lineTo(nx + 2.2, activeHeadY - 6);
      ctx.lineTo(nx - 2.2, activeHeadY - 6);
      ctx.closePath();
      ctx.fill();

      if (isActive && simState.currentLayer < simState.totalLayers) {
        // Active extruded filament droplet
        ctx.fillStyle = beadColor;
        ctx.beginPath();
        ctx.arc(nx, activeHeadY - 2, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    drawNozzleTip(headX - 16, activeNozzleType === "protein", "#d64541");
    drawNozzleTip(headX + 16, activeNozzleType === "lipid", "#f4ead7");

    // Nozzle Labels
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.fillStyle = "rgba(232, 219, 197, 0.78)";
    ctx.textAlign = "right";
    ctx.fillText("N1 · PROTEIN", headX - 50, gantryY + 6);
    ctx.textAlign = "left";
    ctx.fillText("N2 · LIPID", headX + 50, gantryY + 6);
    ctx.textAlign = "left";

    // Build plate caption
    ctx.fillStyle = "rgba(232, 219, 197, 0.52)";
    ctx.font = '400 11px "JetBrains Mono", monospace';
    ctx.fillText("CHILLED BUILD STAGE · 4.0°C", 88, plateY + 29);
    ctx.textAlign = "right";
    ctx.fillText(`Z-HEIGHT ${(layersToDraw * 0.24).toFixed(2)} mm`, w - 88, plateY + 29);
    ctx.textAlign = "left";
  };

  const drawSliceView = (ctx, w, h) => {
    ctx.fillStyle = "#14100f";
    ctx.fillRect(0, 0, w, h);

    // Draw zoomed cross-section steak cut silhouette filled with aligned fibers + marbling
    const cx = w / 2;
    const cy = h / 2 + 6;
    const rx = 285;
    const ry = 160;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.92, cy - ry * 0.2);
    ctx.bezierCurveTo(cx - rx * 0.85, cy - ry * 1.05, cx + rx * 0.4, cy - ry * 1.05, cx + rx * 0.88, cy - ry * 0.42);
    ctx.bezierCurveTo(cx + rx * 1.08, cy + ry * 0.15, cx + rx * 0.72, cy + ry * 0.95, cx - rx * 0.15, cy + ry * 0.94);
    ctx.bezierCurveTo(cx - rx * 0.82, cy + ry * 0.92, cx - rx * 1.04, cy + ry * 0.35, cx - rx * 0.92, cy - ry * 0.2);
    ctx.closePath();

    // Exterior fat cap rim
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#e6d6bc";
    ctx.stroke();

    ctx.clip();

    // Base rich red meat ground
    ctx.fillStyle = "#6e1b1c";
    ctx.fillRect(cx - rx - 30, cy - ry - 30, rx * 2 + 60, ry * 2 + 60);

    // Fiber grain curves (density controlled)
    const rows = simState.density === 3 ? 64 : simState.density === 1 ? 34 : 48;
    const stepY = (ry * 2.2) / rows;
    for (let i = 0; i < rows; i++) {
      const y0 = cy - ry * 1.1 + i * stepY;
      ctx.beginPath();
      for (let x = cx - rx - 20; x <= cx + rx + 20; x += 14) {
        const wave = Math.sin(x * 0.016 + i * 0.28) * 9 + Math.cos(x * 0.032 - i * 0.14) * 3;
        if (x === cx - rx - 20) ctx.moveTo(x, y0 + wave);
        else ctx.lineTo(x, y0 + wave);
      }
      ctx.strokeStyle = i % 2 === 0 ? "rgba(176, 46, 44, 0.86)" : "rgba(128, 26, 27, 0.88)";
      ctx.lineWidth = stepY * 0.74;
      ctx.stroke();
    }

    // Marbling vein network proportional to simState.marbling
    const veinCount = Math.round(simState.marbling * 1.45);
    const rand = mulberry32(9001 + simState.density * 31);
    for (let v = 0; v < veinCount; v++) {
      const vx = cx - rx * 0.85 + rand() * rx * 1.7;
      const vy = cy - ry * 0.8 + rand() * ry * 1.6;
      const len = 34 + rand() * 88;
      const angle = (rand() - 0.5) * 0.65;
      ctx.beginPath();
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(
        vx + Math.cos(angle) * len * 0.5,
        vy + Math.sin(angle) * len * 0.5 - 12 + rand() * 24,
        vx + Math.cos(angle) * len,
        vy + Math.sin(angle) * len
      );
      ctx.strokeStyle = "rgba(243, 231, 210, 0.86)";
      ctx.lineWidth = 1.4 + rand() * 3.4;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();

    // Architectural callout markers
    ctx.font = '500 12px "Pretendard Variable", sans-serif';
    ctx.fillStyle = "#e8dbc5";
    ctx.fillText("정렬된 식물성 근섬유 결", 48, 72);
    ctx.strokeStyle = "rgba(232, 219, 197, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(192, 68);
    ctx.lineTo(260, 140);
    ctx.stroke();

    ctx.textAlign = "right";
    ctx.fillText(`지방 마블링 채널 (${simState.marbling}%)`, w - 48, 72);
    ctx.beginPath();
    ctx.moveTo(w - 200, 68);
    ctx.lineTo(w - 270, 165);
    ctx.stroke();
    ctx.textAlign = "left";
  };

  const renderPrinter = () => {
    if (!pCtx || !printerCanvas) return;
    if (simState.view === "slice") {
      drawSliceView(pCtx, printerCanvas.width, printerCanvas.height);
    } else {
      drawExtrudeView(pCtx, printerCanvas.width, printerCanvas.height);
    }
  };

  // Simulator controls bindings
  const applyPreset = (key) => {
    const preset = PRESETS[key];
    if (!preset) return;
    simState.marbling = preset.marbling;
    simState.density = preset.density;
    if (marblingRange) marblingRange.value = String(preset.marbling);
    if (densityRange) densityRange.value = String(preset.density);
    if (simRecipeNote) simRecipeNote.textContent = preset.note;

    presetBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.preset === key);
    });

    // Restart extrusion smoothly if already finished
    if (simState.currentLayer >= simState.totalLayers) {
      simState.currentLayer = 0;
      simState.passProgress = 0;
    }
    updateSimReadouts();
    renderPrinter();
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  if (marblingRange) {
    marblingRange.addEventListener("input", () => {
      simState.marbling = Number(marblingRange.value);
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      updateSimReadouts();
      renderPrinter();
    });
  }

  if (densityRange) {
    densityRange.addEventListener("input", () => {
      simState.density = Number(densityRange.value);
      presetBtns.forEach((b) => b.classList.remove("is-active"));
      updateSimReadouts();
      renderPrinter();
    });
  }

  if (simToggleBtn) {
    simToggleBtn.addEventListener("click", () => {
      simState.isPlaying = !simState.isPlaying;
      if (simState.isPlaying && simState.currentLayer >= simState.totalLayers) {
        simState.currentLayer = 0;
        simState.passProgress = 0;
      }
      updateSimReadouts();
    });
  }

  if (simResetBtn) {
    simResetBtn.addEventListener("click", () => {
      simState.currentLayer = 0;
      simState.passProgress = 0;
      simState.finishedPause = 0;
      simState.isPlaying = true;
      updateSimReadouts();
      renderPrinter();
    });
  }

  simViewTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      simState.view = tab.dataset.simView || "extrude";
      simViewTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      updateSimReadouts();
      renderPrinter();
    });
  });

  /* ========================================================================
     4. MAIN ANIMATION LOOP
     ======================================================================== */
  let lastTs = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!prefersReducedMotion) {
      microTime += dt;
      renderMicro();

      if (simState.isPlaying && simState.view === "extrude") {
        if (simState.currentLayer < simState.totalLayers) {
          simState.passProgress += dt * 3.1;
          if (simState.passProgress >= 1) {
            simState.passProgress = 0;
            simState.currentLayer += 1;
            updateSimReadouts();
          }
        } else {
          simState.finishedPause += dt;
          if (simState.finishedPause > 2.6) {
            simState.currentLayer = 0;
            simState.passProgress = 0;
            simState.finishedPause = 0;
            updateSimReadouts();
          }
        }
        renderPrinter();
      }
    }

    requestAnimationFrame(tick);
  };

  updateSimReadouts();
  renderMicro();
  renderPrinter();
  if (!prefersReducedMotion) {
    requestAnimationFrame(tick);
  }

  /* ========================================================================
     5. PRODUCT CUTS LINEUP SWITCHER
     ======================================================================== */
  const CUTS_DATA = {
    "prime-loin": {
      name: "에버미트 프라임 등심 컷",
      en: "EVERMEAT PRIME STRIPLOIN · R&D TARGET CONCEPT",
      desc: "촘촘하게 정렬된 직선 근섬유 다발과 균형 잡힌 마블링의 조화를 목표로 설계 중인 대표 스테이크 컷 콘셉트입니다. 시어링 시 겉면의 고소한 크러스트와 결대로 부드럽게 찢어지는 속살 구현을 지향합니다.",
      protein: 78,
      lipid: 22,
      grain: "단방향 고밀도 미세 섬유 적층 구조",
      cooking: "주물팬 강불 시어링 · 숯불 그릴",
      usage: "스테이크 다이닝, 지속가능 ESG 밀키트, 호텔 F&B",
    },
    "marbled-rib": {
      name: "에버미트 마블링 립아이",
      en: "EVERMEAT MARBLED RIBEYE · R&D TARGET CONCEPT",
      desc: "식물성 지방 마블링을 다층 교차 경로로 풍부하게 배치해 구웠을 때 육즙과 고소한 풍미를 극대화하는 것을 목표로 하는 컷 콘셉트입니다. 두툼한 구이용부터 얇은 슬라이스 메뉴까지 확장을 지향합니다.",
      protein: 68,
      lipid: 32,
      grain: "교차 적층 탄력 섬유 + 고밀도 지방 포켓 목표",
      cooking: "직화 구이 · 철판 구이 · 시어링",
      usage: "프리미엄 BBQ, 외식 프랜차이즈, 비건 파인다이닝",
    },
    "chef-custom": {
      name: "에버미트 셰프 커스텀 컷",
      en: "EVERMEAT CHEF CUSTOM ARCHITECTURE · R&D VISION",
      desc: "레스토랑 셰프와 식품 기업의 메뉴 특성에 맞춰 두께, 단백질·지방 비율, 결의 강도를 디지털 레시피로 맞춤 출력하는 미래형 B2B 컷 아키텍처를 연구합니다.",
      protein: 84,
      lipid: 16,
      grain: "메뉴별 맞춤형 결 방향 및 밀도 제어 목표",
      cooking: "수비드 · 오븐 로스팅 · 팬 시어링",
      usage: "셰프 콜라보 메뉴, ESG 케이터링, 기업 R&D 테스트",
    },
  };

  const cutTabs = document.querySelectorAll("[data-cut]");
  const cutEls = {
    name: document.getElementById("cut-name"),
    en: document.getElementById("cut-en"),
    desc: document.getElementById("cut-desc"),
    proteinPct: document.getElementById("cut-protein-pct"),
    lipidPct: document.getElementById("cut-lipid-pct"),
    proteinBar: document.getElementById("cut-protein-bar"),
    lipidBar: document.getElementById("cut-lipid-bar"),
    grain: document.getElementById("cut-grain"),
    cooking: document.getElementById("cut-cooking"),
    usage: document.getElementById("cut-usage"),
  };

  cutTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const data = CUTS_DATA[tab.dataset.cut];
      if (!data) return;
      cutTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      if (cutEls.name) cutEls.name.textContent = data.name;
      if (cutEls.en) cutEls.en.textContent = data.en;
      if (cutEls.desc) cutEls.desc.textContent = data.desc;
      if (cutEls.proteinPct) cutEls.proteinPct.textContent = `${data.protein}%`;
      if (cutEls.lipidPct) cutEls.lipidPct.textContent = `${data.lipid}%`;
      if (cutEls.proteinBar) cutEls.proteinBar.style.width = `${data.protein}%`;
      if (cutEls.lipidBar) cutEls.lipidBar.style.width = `${data.lipid}%`;
      if (cutEls.grain) cutEls.grain.textContent = data.grain;
      if (cutEls.cooking) cutEls.cooking.textContent = data.cooking;
      if (cutEls.usage) cutEls.usage.textContent = data.usage;
    });
  });

  /* ========================================================================
     6. INQUIRY FORM VALIDATION & SUBMISSION UX
     ======================================================================== */
  const form = document.getElementById("inquiry-form");
  const feedback = document.getElementById("form-feedback");

  if (form && feedback) {
    const nameInput = document.getElementById("f-name");
    const emailInput = document.getElementById("f-email");
    const msgInput = document.getElementById("f-message");
    const errName = document.getElementById("err-name");
    const errEmail = document.getElementById("err-email");
    const errMsg = document.getElementById("err-message");

    const setErr = (input, el, msg) => {
      if (!input || !el) return;
      el.textContent = msg;
      input.setAttribute("aria-invalid", msg ? "true" : "false");
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const msgVal = msgInput.value.trim();

      if (!nameVal) {
        setErr(nameInput, errName, "담당자 성함을 입력해 주세요.");
        valid = false;
      } else {
        setErr(nameInput, errName, "");
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
      if (!emailVal || !emailOk) {
        setErr(emailInput, errEmail, "회신 받으실 올바른 이메일 주소를 입력해 주세요.");
        valid = false;
      } else {
        setErr(emailInput, errEmail, "");
      }

      if (msgVal.length < 5) {
        setErr(msgInput, errMsg, "문의 내용을 5자 이상 간단히 작성해 주세요.");
        valid = false;
      } else {
        setErr(msgInput, errMsg, "");
      }

      if (!valid) {
        feedback.hidden = true;
        return;
      }

      const topicSelect = document.getElementById("f-topic");
      const orgInput = document.getElementById("f-org");
      const topicText = topicSelect ? topicSelect.options[topicSelect.selectedIndex].text : "문의";
      const subject = encodeURIComponent(`[EVERMEAT 문의] ${topicText} — ${nameVal}`);
      const body = encodeURIComponent(
        `성함: ${nameVal}\n소속: ${orgInput ? orgInput.value.trim() || "-" : "-"}\n이메일: ${emailVal}\n문의 유형: ${topicText}\n\n내용:\n${msgVal}`
      );

      feedback.hidden = false;
      feedback.innerHTML =
        `<strong>${nameVal}님, 문의 내용이 정상적으로 작성되었습니다.</strong><br />` +
        `아래 버튼을 눌러 <a href="mailto:sorudals@gmail.com?subject=${subject}&body=${body}" style="text-decoration:underline;color:#f6f1e9;font-weight:600;">sorudals@gmail.com으로 바로 메일 발송하기</a>를 진행해 주세요.`;

      form.reset();
    });
  }

  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "sorudals@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "복사됨";
        setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1800);
      } catch (_) {
        // Fallback ignored cleanly
      }
    });
  }

  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
