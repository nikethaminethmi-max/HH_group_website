/* ==========================================================================
   VOYAGE LANKA GROUP — CINEMATIC 60FPS CANVAS PAGE TRANSITION ENGINE
   Four bespoke, high-detail commercial scenes:
     1. ahungalla  -> Adult Green Sea Turtle in volumetric underwater scene
     2. peacock    -> Three Giant Sri Lankan Elephants in golden-hour safari
     3. chalana    -> Fiberglass Motorboat slicing tropical ocean swells
     4. auto       -> Luxury GT Sedan driving across reflective twilight asphalt
   ========================================================================== */

(() => {
  'use strict';

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);

  // ------------------------------------------------------------------------
  // 1. AHUNGALLA SEA TURTLES — VOLUMETRIC UNDERWATER GREEN SEA TURTLE
  // ------------------------------------------------------------------------
  function createTurtleScene(W, H) {
    const bubbles = Array.from({ length: 30 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.8 + Math.random() * 5.2,
      vy: 28 + Math.random() * 55,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.45
    }));

    const particles = Array.from({ length: 48 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.8 + Math.random() * 2,
      vx: 10 + Math.random() * 25,
      vy: -6 + Math.random() * 12,
      alpha: 0.15 + Math.random() * 0.35
    }));

    const rays = Array.from({ length: 6 }, (_, i) => ({
      x: W * (0.12 + i * 0.17),
      width: W * (0.06 + (i % 3) * 0.03),
      phase: i * 1.1
    }));

    function drawFlipper(ctx, points, strokePhase, fillMain, fillEdge, isFront) {
      ctx.save();
      const flap = Math.sin(strokePhase);
      const twist = Math.cos(strokePhase);
      // Natural figure-8 swimming deformation
      const tipShiftY = isFront ? flap * 68 : flap * 16;
      const tipShiftX = isFront ? twist * 22 : twist * 10;
      const scaleY = isFront ? 0.65 + 0.35 * Math.abs(Math.cos(strokePhase * 0.5)) : 1;

      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      ctx.bezierCurveTo(
        points[1].x + tipShiftX * 0.3,
        points[1].y + tipShiftY * 0.4 * scaleY,
        points[2].x + tipShiftX * 0.8,
        points[2].y + tipShiftY * 0.85 * scaleY,
        points[3].x + tipShiftX,
        points[3].y + tipShiftY * scaleY
      );
      ctx.bezierCurveTo(
        points[4].x + tipShiftX * 0.6,
        points[4].y + tipShiftY * 0.5 * scaleY,
        points[5].x,
        points[5].y,
        points[0].x,
        points[0].y
      );
      ctx.closePath();

      const grad = ctx.createLinearGradient(
        points[0].x,
        points[0].y,
        points[3].x + tipShiftX,
        points[3].y + tipShiftY * scaleY
      );
      grad.addColorStop(0, fillMain);
      grad.addColorStop(1, fillEdge);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(11, 44, 42, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Scale highlights along leading edge
      ctx.fillStyle = 'rgba(210, 195, 145, 0.28)';
      for (let s = 0.25; s <= 0.78; s += 0.16) {
        const sx = lerp(points[0].x, points[3].x + tipShiftX, s);
        const sy = lerp(points[0].y, points[3].y + tipShiftY * scaleY, s) + 3;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 6, 3, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    return {
      duration: 2.6,
      render(ctx, t, dt, p) {
        // Deep ocean backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#0d7576');
        bg.addColorStop(0.38, '#074052');
        bg.addColorStop(1, '#021a24');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Volumetric sunlight rays from surface
        ctx.save();
        rays.forEach((ray) => {
          const sway = Math.sin(t * 0.9 + ray.phase) * 28;
          const rGrad = ctx.createLinearGradient(ray.x + sway, 0, ray.x - 160 + sway, H * 0.88);
          rGrad.addColorStop(0, 'rgba(130, 238, 224, 0.16)');
          rGrad.addColorStop(0.6, 'rgba(66, 199, 185, 0.05)');
          rGrad.addColorStop(1, 'rgba(66, 199, 185, 0)');
          ctx.fillStyle = rGrad;
          ctx.beginPath();
          ctx.moveTo(ray.x + sway, 0);
          ctx.lineTo(ray.x + ray.width + sway, 0);
          ctx.lineTo(ray.x + ray.width - 210 + sway, H * 0.92);
          ctx.lineTo(ray.x - 240 + sway, H * 0.92);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();

        // Distant soft ocean floor / reef silhouette for depth
        ctx.save();
        ctx.fillStyle = 'rgba(2, 20, 28, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 60) {
          const y = H * 0.87 + Math.sin(x * 0.008 + t * 0.4) * 18 + Math.cos(x * 0.02) * 8;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Marine snow particles
        particles.forEach((pt) => {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          if (pt.x > W + 10) pt.x = -10;
          if (pt.y < -10) pt.y = H + 10;
          if (pt.y > H + 10) pt.y = -10;
          ctx.fillStyle = `rgba(180, 240, 235, ${pt.alpha})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Turtle horizontal travel (right -> left)
        const scale = clamp(Math.min(W * 0.00145, H * 0.0022), 0.72, 1.85);
        const halfSpan = 220 * scale;
        const easeP = easeInOutCubic(p);
        const turtleX = lerp(W + halfSpan, -halfSpan, easeP);
        const strokePhase = t * 3.1;
        const glideBob = Math.sin(strokePhase) * 14 * scale;
        const turtleY = H * 0.50 + glideBob;
        const pitch = Math.cos(strokePhase) * 0.055;

        ctx.save();
        ctx.translate(turtleX, turtleY);
        ctx.rotate(pitch);
        ctx.scale(scale, scale);

        // Far rear flipper
        drawFlipper(
          ctx,
          [
            { x: 96, y: 12 },
            { x: 132, y: 18 },
            { x: 162, y: 34 },
            { x: 170, y: 48 },
            { x: 142, y: 46 },
            { x: 108, y: 28 }
          ],
          strokePhase + 1.2,
          '#1b4b43',
          '#0f2f2b',
          false
        );

        // Far front flipper
        drawFlipper(
          ctx,
          [
            { x: -32, y: -12 },
            { x: -16, y: -56 },
            { x: 18, y: -92 },
            { x: 52, y: -102 },
            { x: 34, y: -62 },
            { x: -4, y: -18 }
          ],
          strokePhase + Math.PI * 0.82,
          '#215b52',
          '#133a35',
          true
        );

        // Neck & Head (facing left)
        ctx.save();
        const headNod = Math.sin(strokePhase * 0.5) * 0.04;
        ctx.translate(-86, -6);
        ctx.rotate(headNod);

        // Neck folds
        const neckGrad = ctx.createLinearGradient(-48, -22, 16, 22);
        neckGrad.addColorStop(0, '#4f6d43');
        neckGrad.addColorStop(0.5, '#3b5734');
        neckGrad.addColorStop(1, '#263d24');
        ctx.fillStyle = neckGrad;
        ctx.beginPath();
        ctx.moveTo(14, -18);
        ctx.bezierCurveTo(-18, -24, -46, -26, -64, -12);
        ctx.bezierCurveTo(-72, -4, -70, 12, -52, 18);
        ctx.bezierCurveTo(-30, 24, -4, 20, 16, 16);
        ctx.closePath();
        ctx.fill();

        // Lighter throat/chin shading
        ctx.fillStyle = 'rgba(220, 204, 155, 0.55)';
        ctx.beginPath();
        ctx.moveTo(-58, 12);
        ctx.quadraticCurveTo(-24, 21, 10, 14);
        ctx.quadraticCurveTo(-24, 12, -58, 12);
        ctx.fill();

        // Eye & Eyelid
        ctx.fillStyle = '#182419';
        ctx.beginPath();
        ctx.ellipse(-42, -5, 6.2, 5.2, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#070b08';
        ctx.beginPath();
        ctx.arc(-43, -5, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.beginPath();
        ctx.arc(-44.5, -6.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Plastron (underbelly edge visible)
        ctx.fillStyle = '#d4c396';
        ctx.beginPath();
        ctx.ellipse(6, 28, 92, 22, 0.04, 0, Math.PI * 2);
        ctx.fill();

        // Carapace (Adult Green Sea Turtle Shell)
        const shellGrad = ctx.createRadialGradient(-16, -24, 14, 10, -4, 130);
        shellGrad.addColorStop(0, '#7a8440');
        shellGrad.addColorStop(0.42, '#4d5d2f');
        shellGrad.addColorStop(0.78, '#2d3f22');
        shellGrad.addColorStop(1, '#1a2917');
        ctx.fillStyle = shellGrad;
        ctx.beginPath();
        ctx.moveTo(-98, 2);
        ctx.bezierCurveTo(-82, -54, -18, -66, 46, -54);
        ctx.bezierCurveTo(96, -44, 126, -12, 122, 14);
        ctx.bezierCurveTo(100, 32, 30, 36, -34, 30);
        ctx.bezierCurveTo(-74, 26, -96, 16, -98, 2);
        ctx.closePath();
        ctx.fill();

        // Carapace Scute Patterns & Amber Marginal Rim
        ctx.strokeStyle = 'rgba(218, 190, 122, 0.45)';
        ctx.lineWidth = 2;
        const scutes = [
          [-56, -20, 26, 16, -0.25],
          [-16, -30, 30, 18, -0.08],
          [32, -26, 28, 17, 0.12],
          [76, -12, 22, 14, 0.3],
          [-38, 4, 28, 14, -0.12],
          [8, -2, 32, 15, 0.02],
          [56, 4, 26, 13, 0.16]
        ];
        scutes.forEach(([sx, sy, rx, ry, rot]) => {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(rot);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(138, 118, 62, 0.18)';
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        });

        // Subtle animated caustic light shimmer over shell
        const shimmerX = Math.sin(t * 2.2) * 35;
        const caustic = ctx.createLinearGradient(shimmerX - 45, -60, shimmerX + 45, 25);
        caustic.addColorStop(0, 'rgba(130, 245, 230, 0)');
        caustic.addColorStop(0.5, 'rgba(130, 245, 230, 0.18)');
        caustic.addColorStop(1, 'rgba(130, 245, 230, 0)');
        ctx.fillStyle = caustic;
        ctx.beginPath();
        ctx.ellipse(8, -16, 95, 36, 0, 0, Math.PI * 2);
        ctx.fill();

        // Near rear flipper
        drawFlipper(
          ctx,
          [
            { x: 90, y: 18 },
            { x: 126, y: 30 },
            { x: 158, y: 52 },
            { x: 162, y: 66 },
            { x: 132, y: 58 },
            { x: 96, y: 34 }
          ],
          strokePhase + 0.6,
          '#3a5e44',
          '#1e3729',
          false
        );

        // Near front flipper (hero stroke)
        drawFlipper(
          ctx,
          [
            { x: -34, y: 12 },
            { x: -12, y: 42 },
            { x: 26, y: 68 },
            { x: 64, y: 80 },
            { x: 40, y: 38 },
            { x: -4, y: 14 }
          ],
          strokePhase,
          '#4c734c',
          '#223e2c',
          true
        );

        ctx.restore();

        // Foreground rising refractive bubbles
        bubbles.forEach((b) => {
          b.y -= b.vy * dt;
          b.x += Math.sin(t * 2.2 + b.wobble) * 14 * dt;
          if (b.y < -16) {
            b.y = H + 16;
            b.x = Math.random() * W;
          }
          ctx.save();
          ctx.strokeStyle = `rgba(210, 255, 250, ${b.alpha})`;
          ctx.lineWidth = 1.2;
          ctx.fillStyle = `rgba(140, 235, 230, ${b.alpha * 0.25})`;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.9})`;
          ctx.beginPath();
          ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }
    };
  }

  // ------------------------------------------------------------------------
  // 2. CEYLON PEACOCK TRAVELS — THREE GIANT SRI LANKAN ELEPHANTS (SAFARI)
  // ------------------------------------------------------------------------
  function createElephantScene(W, H) {
    const dustPuffs = [];
    const trees = Array.from({ length: 14 }, (_, i) => ({
      x: (W * 1.4 / 14) * i + (i % 2) * 35,
      h: H * (0.18 + (i % 4) * 0.055),
      canopyW: 90 + (i % 3) * 45,
      layer: i % 2
    }));
    const grassBlades = Array.from({ length: 75 }, (_, i) => ({
      x: (W * 1.15 / 75) * i,
      h: 14 + (i % 5) * 8,
      lean: ((i % 7) - 3) * 2.2,
      fg: i % 3 === 0
    }));

    function spawnDust(x, y, scale) {
      for (let i = 0; i < 6; i++) {
        dustPuffs.push({
          x: x + (Math.random() - 0.5) * 26 * scale,
          y: y - Math.random() * 8 * scale,
          vx: (12 + Math.random() * 28) * scale,
          vy: -(8 + Math.random() * 22) * scale,
          r: (7 + Math.random() * 14) * scale,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6
        });
      }
    }

    // Articulated elephant renderer (local coordinates anchored at foot-ground center)
    function drawElephant(ctx, cfg, worldX, groundY, stridePhase, dt) {
      const s = cfg.scale;
      ctx.save();
      ctx.translate(worldX, groundY);

      // Ground contact shadow
      const shadowGrad = ctx.createRadialGradient(0, 4 * s, 10 * s, 0, 4 * s, 145 * s);
      shadowGrad.addColorStop(0, 'rgba(14, 18, 12, 0.52)');
      shadowGrad.addColorStop(0.7, 'rgba(14, 18, 12, 0.22)');
      shadowGrad.addColorStop(1, 'rgba(14, 18, 12, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(6 * s, 6 * s, 148 * s, 22 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle vertical weight shift & shoulder sway per stride
      const bodyBob = Math.abs(Math.sin(stridePhase)) * -5.5 * s;
      const shoulderRoll = Math.sin(stridePhase) * 0.018;

      ctx.translate(0, bodyBob);
      ctx.scale(s, s);

      // Leg helper with natural stance/swing kinematics & wrinkle shading
      function drawLeg(hipX, hipY, legPhase, isFront, isFar) {
        const swing = Math.sin(legPhase);
        const lift = Math.max(0, -Math.cos(legPhase));
        const footX = hipX + swing * 32;
        const footY = -lift * 18; // Stance stays planted at y=0 (ground), swing lifts cleanly!
        const kneeX = lerp(hipX, footX, 0.52) + (isFront ? -6 : 6) - lift * 10;
        const kneeY = lerp(hipY, footY, 0.5) - lift * 6;

        // Spawn dust at foot strike transition
        if (lift < 0.04 && Math.cos(legPhase) > 0.95 && Math.random() < 0.35) {
          spawnDust(worldX + footX * s, groundY, s);
        }

        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const baseColor = isFar ? cfg.skinFar : cfg.skinNear;
        const darkColor = cfg.skinDark;

        // Upper limb
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = isFront ? 34 : 38;
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.stroke();

        // Lower limb
        ctx.lineWidth = isFront ? 30 : 31;
        ctx.beginPath();
        ctx.moveTo(kneeX, kneeY);
        ctx.lineTo(footX, footY - 12);
        ctx.stroke();

        // Cushioned cylindrical elephant foot
        ctx.fillStyle = baseColor;
        ctx.beginPath();
        ctx.ellipse(footX - 2, footY - 7, 19, 11, 0, 0, Math.PI * 2);
        ctx.fill();

        // Subtle knee & ankle dermal creases
        ctx.strokeStyle = darkColor;
        ctx.lineWidth = 1.6;
        for (let w = -1; w <= 1; w++) {
          ctx.beginPath();
          ctx.moveTo(kneeX - 10, kneeY + w * 4);
          ctx.quadraticCurveTo(kneeX, kneeY + w * 4 + 2, kneeX + 10, kneeY + w * 4);
          ctx.stroke();
        }

        // Pale elephant toenails (3 visible)
        ctx.fillStyle = '#c8beaa';
        for (let n = 0; n < 3; n++) {
          ctx.beginPath();
          ctx.ellipse(footX - 14 + n * 7, footY - 2, 3.2, 2.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 1. Far-side legs (drawn behind body)
      drawLeg(68, -112, stridePhase + Math.PI, false, true);       // Far hind
      drawLeg(-54, -116, stridePhase + Math.PI * 0.5, true, true); // Far front

      // 2. Tail (swishing gently)
      ctx.save();
      const tailSwing = Math.sin(stridePhase * 0.8 + 0.6) * 10;
      ctx.strokeStyle = cfg.skinDark;
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(106, -138);
      ctx.quadraticCurveTo(122 + tailSwing * 0.5, -104, 116 + tailSwing, -72);
      ctx.stroke();
      // Tail tuft
      ctx.fillStyle = '#1b1a18';
      ctx.beginPath();
      ctx.ellipse(116 + tailSwing, -68, 4, 8, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Main Torso & Back (Sri Lankan elephant domed shoulder & rounded back)
      ctx.save();
      ctx.rotate(shoulderRoll);
      const bodyGrad = ctx.createRadialGradient(-30, -172, 20, 10, -142, 165);
      bodyGrad.addColorStop(0, cfg.skinHighlight);
      bodyGrad.addColorStop(0.55, cfg.skinNear);
      bodyGrad.addColorStop(1, cfg.skinDark);
      ctx.fillStyle = bodyGrad;

      ctx.beginPath();
      ctx.moveTo(-88, -150);
      ctx.bezierCurveTo(-80, -214, -18, -224, 48, -210);
      ctx.bezierCurveTo(98, -198, 118, -158, 110, -112);
      ctx.bezierCurveTo(104, -84, 62, -78, 14, -80);
      ctx.bezierCurveTo(-40, -82, -88, -94, -88, -150);
      ctx.closePath();
      ctx.fill();

      // Natural skin wrinkles across flank & shoulder
      ctx.strokeStyle = 'rgba(22, 20, 18, 0.28)';
      ctx.lineWidth = 1.5;
      for (let r = 0; r < 7; r++) {
        const rx = -35 + r * 19;
        ctx.beginPath();
        ctx.moveTo(rx, -185 + (r % 2) * 8);
        ctx.quadraticCurveTo(rx + 4, -140, rx - 3, -95);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Near-side legs (drawn over torso)
      drawLeg(62, -110, stridePhase, false, false);                   // Near hind
      drawLeg(-58, -114, stridePhase + Math.PI * 1.5, true, false);  // Near front

      // 5. Head, Sri Lankan Twin-Dome Forehead, Trunk, Tusks & Ear
      ctx.save();
      const headNod = Math.sin(stridePhase) * 0.032;
      ctx.translate(-86, -170);
      ctx.rotate(headNod);

      // Head silhouette
      const headGrad = ctx.createRadialGradient(-20, -20, 8, 0, 0, 70);
      headGrad.addColorStop(0, cfg.skinHighlight);
      headGrad.addColorStop(0.6, cfg.skinNear);
      headGrad.addColorStop(1, cfg.skinDark);
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(22, -26);
      // Twin-boss domed crown (Elephas maximus)
      ctx.bezierCurveTo(6, -54, -36, -54, -46, -24);
      ctx.bezierCurveTo(-56, 2, -52, 26, -34, 38);
      ctx.bezierCurveTo(-12, 48, 22, 42, 30, 12);
      ctx.closePath();
      ctx.fill();

      // Articulated Multi-Segment Trunk
      const trunkSwing = Math.sin(stridePhase * 0.7 + cfg.trunkPhase) * 16;
      const trunkCurl = Math.cos(stridePhase * 0.7 + cfg.trunkPhase) * 10;
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(-46, -12);
      ctx.bezierCurveTo(
        -72 + trunkSwing * 0.3,
        14,
        -84 + trunkSwing * 0.75,
        66,
        -66 + trunkSwing,
        104
      );
      ctx.bezierCurveTo(
        -58 + trunkSwing + trunkCurl,
        118,
        -44 + trunkSwing + trunkCurl,
        114,
        -48 + trunkSwing * 0.85,
        96
      );
      ctx.bezierCurveTo(
        -56 + trunkSwing * 0.55,
        62,
        -48 + trunkSwing * 0.2,
        24,
        -24,
        22
      );
      ctx.closePath();
      ctx.fill();

      // Trunk ring wrinkles
      ctx.strokeStyle = 'rgba(20, 18, 16, 0.32)';
      ctx.lineWidth = 1.3;
      for (let k = 0.2; k <= 0.85; k += 0.13) {
        const tx = lerp(-38, -56 + trunkSwing * 0.85, k);
        const ty = lerp(4, 96, k);
        ctx.beginPath();
        ctx.moveTo(tx - 8 * (1 - k * 0.45), ty);
        ctx.quadraticCurveTo(tx, ty + 2.5, tx + 8 * (1 - k * 0.45), ty);
        ctx.stroke();
      }

      // Ivory Tusks (if bull / tusked adult)
      if (cfg.hasTusks) {
        const tuskGrad = ctx.createLinearGradient(-34, 18, -78, 38);
        tuskGrad.addColorStop(0, '#dfd6be');
        tuskGrad.addColorStop(1, '#faf6eb');
        ctx.fillStyle = tuskGrad;
        ctx.beginPath();
        ctx.moveTo(-34, 18);
        ctx.quadraticCurveTo(-58, 36, -84, 24);
        ctx.quadraticCurveTo(-60, 44, -30, 28);
        ctx.closePath();
        ctx.fill();
      }

      // Expressive Eye
      ctx.fillStyle = '#15120f';
      ctx.beginPath();
      ctx.ellipse(-24, -8, 4.2, 3.3, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 210, 0.65)';
      ctx.beginPath();
      ctx.arc(-25, -9, 1.1, 0, Math.PI * 2);
      ctx.fill();

      // Asian Elephant Fan Ear (with subtle depigmentation spots)
      const earFlap = 0.88 + 0.12 * Math.sin(stridePhase * 0.85 + cfg.earPhase);
      ctx.save();
      ctx.translate(6, -12);
      ctx.scale(earFlap, 1);
      const earGrad = ctx.createLinearGradient(-16, -24, 34, 34);
      earGrad.addColorStop(0, cfg.skinNear);
      earGrad.addColorStop(0.85, cfg.skinDark);
      earGrad.addColorStop(1, '#6b5c52');
      ctx.fillStyle = earGrad;
      ctx.beginPath();
      ctx.moveTo(-6, -24);
      ctx.bezierCurveTo(22, -32, 42, -10, 36, 20);
      ctx.bezierCurveTo(30, 42, 6, 46, -6, 26);
      ctx.bezierCurveTo(-12, 10, -12, -10, -6, -24);
      ctx.closePath();
      ctx.fill();

      // Iconic Sri Lankan pinkish ear-edge freckling
      if (cfg.freckles) {
        ctx.fillStyle = 'rgba(182, 134, 120, 0.42)';
        ctx.beginPath();
        ctx.arc(28, 12, 3.2, 0, Math.PI * 2);
        ctx.arc(22, 24, 4.1, 0, Math.PI * 2);
        ctx.arc(14, 32, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.restore();
      ctx.restore();
    }

    // Three distinct Sri Lankan elephants (occupying ~65% of screen height!)
    const baseHeightScale = clamp(H / 410, 0.85, 2.35);
    const elephants = [
      {
        // Largest lead bull/matriarch ahead
        offsetX: 0,
        groundOffsetY: 0,
        scale: baseHeightScale * 1.0,
        strideSpeed: 3.1,
        phaseOffset: 0,
        trunkPhase: 0.2,
        earPhase: 0.4,
        hasTusks: true,
        freckles: true,
        skinHighlight: '#726962',
        skinNear: '#544d47',
        skinFar: '#3d3733',
        skinDark: '#2f2a26'
      },
      {
        // Young calf walking alongside/slightly behind lead
        offsetX: 250 * baseHeightScale,
        groundOffsetY: 10,
        scale: baseHeightScale * 0.56,
        strideSpeed: 3.9,
        phaseOffset: 2.3,
        trunkPhase: 1.5,
        earPhase: 1.9,
        hasTusks: false,
        freckles: false,
        skinHighlight: '#7d7269',
        skinNear: '#605750',
        skinFar: '#463f3a',
        skinDark: '#36302b'
      },
      {
        // Second adult female bringing up the rear of the herd
        offsetX: 485 * baseHeightScale,
        groundOffsetY: -12,
        scale: baseHeightScale * 0.88,
        strideSpeed: 3.25,
        phaseOffset: 4.1,
        trunkPhase: 2.8,
        earPhase: 0.9,
        hasTusks: false,
        freckles: true,
        skinHighlight: '#6b625a',
        skinNear: '#4d4640',
        skinFar: '#38322e',
        skinDark: '#2a2521'
      }
    ];

    const herdSpan = 640 * baseHeightScale;

    return {
      duration: 3.8,
      render(ctx, t, dt, p) {
        const groundY = H * 0.81;

        // Golden-hour Sri Lankan wildlife sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
        skyGrad.addColorStop(0, '#0b221a');
        skyGrad.addColorStop(0.45, '#1d4433');
        skyGrad.addColorStop(0.78, '#7a683a');
        skyGrad.addColorStop(1, '#d8aa5b');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, groundY + 4);

        // Warm golden sun orb & atmospheric haze
        const sunGrad = ctx.createRadialGradient(W * 0.78, H * 0.34, 15, W * 0.78, H * 0.34, W * 0.45);
        sunGrad.addColorStop(0, 'rgba(255, 224, 155, 0.55)');
        sunGrad.addColorStop(0.35, 'rgba(218, 168, 92, 0.22)');
        sunGrad.addColorStop(1, 'rgba(218, 168, 92, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, W, groundY);

        // Parallax camera tracking offset
        const camTrack = p * 90;

        // Distant hazy hill ridge
        ctx.fillStyle = 'rgba(26, 46, 34, 0.65)';
        ctx.beginPath();
        ctx.moveTo(0, groundY);
        for (let x = 0; x <= W; x += 40) {
          const y = groundY - 38 - Math.sin((x + camTrack * 0.25) * 0.006) * 24;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, groundY);
        ctx.closePath();
        ctx.fill();

        // Dry-zone umbrella acacia & palmyra silhouettes
        trees.forEach((tr) => {
          const parallax = tr.layer === 0 ? 0.35 : 0.65;
          const tx = ((tr.x + camTrack * parallax) % (W * 1.4)) - W * 0.2;
          ctx.save();
          ctx.fillStyle = tr.layer === 0 ? 'rgba(24, 38, 28, 0.55)' : 'rgba(18, 30, 22, 0.75)';
          // Trunk
          ctx.fillRect(tx - 4, groundY - tr.h, 8, tr.h);
          // Flat-topped acacia canopy
          ctx.beginPath();
          ctx.ellipse(tx, groundY - tr.h, tr.canopyW * 0.55, tr.h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Warm dusty safari earth ground
        const earthGrad = ctx.createLinearGradient(0, groundY, 0, H);
        earthGrad.addColorStop(0, '#725937');
        earthGrad.addColorStop(0.35, '#4c3a23');
        earthGrad.addColorStop(1, '#241b10');
        ctx.fillStyle = earthGrad;
        ctx.fillRect(0, groundY, W, H - groundY);

        // Background savanna grass
        grassBlades.forEach((g) => {
          if (g.fg) return;
          const gx = ((g.x + camTrack * 0.9) % (W * 1.15)) - W * 0.08;
          ctx.strokeStyle = 'rgba(176, 146, 82, 0.48)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(gx, groundY + 4);
          ctx.quadraticCurveTo(gx + g.lean, groundY - g.h * 0.6, gx + g.lean * 1.5, groundY - g.h);
          ctx.stroke();
        });

        // Herd traversal (smooth ease-in-out right -> left, keeping all 3 visible)
        const easeP = easeInOutCubic(p);
        const leadX = lerp(W + 190 * baseHeightScale, -herdSpan - 170 * baseHeightScale, easeP);

        // Draw back-to-front by ground depth (second adult -> lead -> calf)
        const drawOrder = [elephants[2], elephants[0], elephants[1]];
        drawOrder.forEach((el) => {
          const ex = leadX + el.offsetX;
          const ey = groundY + el.groundOffsetY;
          const stridePhase = t * el.strideSpeed + el.phaseOffset;
          drawElephant(ctx, el, ex, ey, stridePhase, dt);
        });

        // Rising golden dust particles beneath feet
        for (let i = dustPuffs.length - 1; i >= 0; i--) {
          const d = dustPuffs[i];
          d.life += dt;
          if (d.life >= d.maxLife) {
            dustPuffs.splice(i, 1);
            continue;
          }
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.r += 14 * dt;
          const alpha = (1 - d.life / d.maxLife) * 0.34;
          const dGrad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
          dGrad.addColorStop(0, `rgba(222, 184, 118, ${alpha})`);
          dGrad.addColorStop(1, 'rgba(222, 184, 118, 0)');
          ctx.fillStyle = dGrad;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Foreground swaying savanna grass
        grassBlades.forEach((g) => {
          if (!g.fg) return;
          const gx = ((g.x + camTrack * 1.35) % (W * 1.15)) - W * 0.08;
          const sway = Math.sin(t * 2 + gx * 0.02) * 3;
          ctx.strokeStyle = 'rgba(195, 160, 92, 0.55)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(gx, H);
          ctx.quadraticCurveTo(gx + g.lean + sway, H - g.h * 1.2, gx + g.lean * 1.6 + sway, H - g.h * 2.1);
          ctx.stroke();
        });
      }
    };
  }

  // ------------------------------------------------------------------------
  // 3. CHALANA BOAT YARD — PREMIUM FIBERGLASS MOTORBOAT ON TROPICAL OCEAN
  // ------------------------------------------------------------------------
  function createBoatScene(W, H) {
    const droplets = [];
    const wakeFoam = [];

    function waveHeight(x, t, horizonY) {
      return (
        horizonY +
        H * 0.13 +
        Math.sin(x * 0.011 + t * 3.4) * 9 +
        Math.cos(x * 0.023 - t * 2.1) * 4.5
      );
    }

    return {
      duration: 2.6,
      render(ctx, t, dt, p) {
        const horizonY = H * 0.44;

        // Tropical daylight sky
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#1c4d75');
        sky.addColorStop(0.55, '#5998bd');
        sky.addColorStop(1, '#cbe3ef');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, horizonY);

        // Sun glow near horizon
        const sun = ctx.createRadialGradient(W * 0.72, horizonY - 25, 10, W * 0.72, horizonY - 25, W * 0.35);
        sun.addColorStop(0, 'rgba(255, 252, 232, 0.75)');
        sun.addColorStop(0.4, 'rgba(255, 240, 200, 0.2)');
        sun.addColorStop(1, 'rgba(255, 240, 200, 0)');
        ctx.fillStyle = sun;
        ctx.fillRect(0, 0, W, horizonY);

        // Distant Sri Lankan coastal headland
        ctx.fillStyle = 'rgba(42, 82, 108, 0.38)';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.quadraticCurveTo(W * 0.25, horizonY - 24, W * 0.52, horizonY);
        ctx.lineTo(W, horizonY);
        ctx.closePath();
        ctx.fill();

        // Deep ocean base
        const sea = ctx.createLinearGradient(0, horizonY, 0, H);
        sea.addColorStop(0, '#1b6d96');
        sea.addColorStop(0.35, '#114a70');
        sea.addColorStop(1, '#07223a');
        ctx.fillStyle = sea;
        ctx.fillRect(0, horizonY, W, H - horizonY);

        // Sunlit water glints
        ctx.save();
        for (let i = 0; i < 18; i++) {
          const gy = horizonY + 12 + i * ((H - horizonY) / 22);
          const gx = W * 0.72 + Math.sin(t * 2 + i) * 40 - i * 8;
          ctx.fillStyle = `rgba(255, 250, 225, ${0.28 - i * 0.012})`;
          ctx.fillRect(gx - 28, gy, 56 + i * 3, 2);
        }
        ctx.restore();

        // Midground ocean swell
        ctx.fillStyle = 'rgba(20, 121, 165, 0.42)';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 30) {
          ctx.lineTo(x, waveHeight(x, t * 0.85, horizonY - 12));
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        // Boat trajectory (right -> left)
        const scale = clamp(Math.min(W * 0.00145, H * 0.0023), 0.72, 1.75);
        const halfLen = 230 * scale;
        const easeP = easeInOutCubic(p);
        const boatX = lerp(W + halfLen + 40, -halfLen - 160, easeP);
        const boatWaterY = waveHeight(boatX, t, horizonY);
        const slope =
          (waveHeight(boatX + 30, t, horizonY) - waveHeight(boatX - 30, t, horizonY)) / 60;
        const pitch = clamp(slope * 0.65 - 0.035, -0.09, 0.06);

        // Spawn bow spray & stern wake foam
        const bowX = boatX - 185 * scale;
        const sternX = boatX + 190 * scale;
        for (let i = 0; i < 3; i++) {
          droplets.push({
            x: bowX + (Math.random() - 0.2) * 35 * scale,
            y: boatWaterY + 6 * scale,
            vx: (40 + Math.random() * 90) * scale,
            vy: -(45 + Math.random() * 85) * scale,
            r: (2 + Math.random() * 3.8) * scale,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.25
          });
        }
        wakeFoam.push({
          x: sternX,
          y: boatWaterY + 12 * scale,
          w: (24 + Math.random() * 20) * scale,
          h: (8 + Math.random() * 6) * scale,
          life: 0,
          maxLife: 0.95
        });

        // Flowing wake behind boat
        for (let i = wakeFoam.length - 1; i >= 0; i--) {
          const w = wakeFoam[i];
          w.life += dt;
          if (w.life >= w.maxLife) {
            wakeFoam.splice(i, 1);
            continue;
          }
          w.x += 55 * dt;
          w.w += 42 * dt;
          w.h += 12 * dt;
          const a = (1 - w.life / w.maxLife) * 0.55;
          ctx.fillStyle = `rgba(235, 246, 252, ${a})`;
          ctx.beginPath();
          ctx.ellipse(w.x, w.y, w.w, w.h, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Boat Reflection in Water
        ctx.save();
        ctx.translate(boatX, boatWaterY + 34 * scale);
        ctx.scale(scale, -scale * 0.42);
        ctx.fillStyle = 'rgba(10, 26, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 190, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw Detailed Fiberglass Motorboat (facing left)
        ctx.save();
        ctx.translate(boatX, boatWaterY);
        ctx.rotate(pitch);
        ctx.scale(scale, scale);

        // Outboard Engine on Stern (right)
        ctx.fillStyle = '#1d2730';
        ctx.beginPath();
        ctx.roundRect(184, -46, 28, 48, 6);
        ctx.fill();
        ctx.fillStyle = '#aab7c4';
        ctx.fillRect(190, -34, 18, 4);
        // Lower unit into water
        ctx.fillStyle = '#11181e';
        ctx.fillRect(192, 2, 12, 24);

        // Cockpit Seating & Helm Console
        ctx.fillStyle = '#d9dfe5';
        ctx.beginPath();
        ctx.roundRect(45, -42, 54, 24, 5);
        ctx.roundRect(-24, -44, 42, 26, 5);
        ctx.fill();
        // Helm console
        ctx.fillStyle = '#162d44';
        ctx.beginPath();
        ctx.moveTo(-48, -20);
        ctx.lineTo(-34, -56);
        ctx.lineTo(-4, -56);
        ctx.lineTo(4, -20);
        ctx.closePath();
        ctx.fill();

        // Tinted Wrap-Around Windscreen with Glass Reflection
        const glassGrad = ctx.createLinearGradient(-44, -64, 34, -24);
        glassGrad.addColorStop(0, 'rgba(20, 48, 72, 0.92)');
        glassGrad.addColorStop(0.45, 'rgba(130, 195, 224, 0.58)');
        glassGrad.addColorStop(1, 'rgba(16, 42, 67, 0.92)');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.moveTo(-64, -22);
        ctx.lineTo(-28, -64);
        ctx.lineTo(34, -64);
        ctx.lineTo(46, -22);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#cfd8e0';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Chrome Bow Rail
        ctx.strokeStyle = '#dce4ec';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-180, -14);
        ctx.lineTo(-162, -28);
        ctx.lineTo(-68, -28);
        ctx.stroke();

        // Glossy Fiberglass Hull
        const hullGrad = ctx.createLinearGradient(0, -24, 0, 24);
        hullGrad.addColorStop(0, '#ffffff');
        hullGrad.addColorStop(0.48, '#e8eff5');
        hullGrad.addColorStop(1, '#b5c4d1');
        ctx.fillStyle = hullGrad;
        ctx.beginPath();
        ctx.moveTo(-212, -14); // Sharp bow tip
        ctx.bezierCurveTo(-150, -18, 60, -22, 186, -20);
        ctx.lineTo(182, 16);
        ctx.bezierCurveTo(60, 26, -120, 26, -172, 12);
        ctx.lineTo(-212, -14);
        ctx.closePath();
        ctx.fill();

        // Marine Navy & Ocean-Blue Hull Accent Stripe
        ctx.fillStyle = '#102A43';
        ctx.beginPath();
        ctx.moveTo(-194, -5);
        ctx.lineTo(184, -8);
        ctx.lineTo(183, 4);
        ctx.lineTo(-182, 5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#1479A5';
        ctx.beginPath();
        ctx.moveTo(-184, 4);
        ctx.lineTo(183, 3);
        ctx.lineTo(182, 8);
        ctx.lineTo(-176, 8);
        ctx.closePath();
        ctx.fill();

        // Glossy Sky Specular Sheen on Hull
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.beginPath();
        ctx.moveTo(-185, -13);
        ctx.lineTo(175, -16);
        ctx.lineTo(175, -12);
        ctx.lineTo(-185, -10);
        ctx.closePath();
        ctx.fill();

        ctx.restore();

        // Foreground wave & white-water bow spray
        ctx.fillStyle = 'rgba(7, 34, 58, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 25) {
          ctx.lineTo(x, waveHeight(x, t * 1.15, horizonY + 14));
        }
        ctx.lineTo(W, H);
        ctx.closePath();
        ctx.fill();

        for (let i = droplets.length - 1; i >= 0; i--) {
          const d = droplets[i];
          d.life += dt;
          if (d.life >= d.maxLife) {
            droplets.splice(i, 1);
            continue;
          }
          d.vy += 260 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          const a = 1 - d.life / d.maxLife;
          ctx.fillStyle = `rgba(245, 252, 255, ${a * 0.9})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
  }

  // ------------------------------------------------------------------------
  // 4. HETTI HANDI AUTO TRADERS — LUXURY AUTOMOTIVE COMMERCIAL
  // ------------------------------------------------------------------------
  function createAutoScene(W, H) {
    const streaks = Array.from({ length: 18 }, (_, i) => ({
      x: (W / 18) * i,
      y: H * (0.18 + (i % 6) * 0.08),
      len: 40 + (i % 4) * 35,
      speed: 380 + (i % 3) * 140,
      alpha: 0.08 + (i % 3) * 0.06
    }));

    function drawWheel(ctx, cx, cy, r, angle) {
      ctx.save();
      ctx.translate(cx, cy);

      // Dark rubber tyre
      const tyreGrad = ctx.createRadialGradient(0, 0, r * 0.62, 0, 0, r);
      tyreGrad.addColorStop(0, '#181a1d');
      tyreGrad.addColorStop(0.85, '#101214');
      tyreGrad.addColorStop(1, '#26292e');
      ctx.fillStyle = tyreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Inner brake disc & metallic caliper (stationary!)
      ctx.fillStyle = '#3a3f47';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b99a68';
      ctx.beginPath();
      ctx.arc(r * 0.25, -r * 0.12, r * 0.16, 0, Math.PI * 2);
      ctx.fill();

      // Rotating multi-spoke alloy rim
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = '#cfd5dc';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2);
        ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
        ctx.stroke();
      }
      // Rim barrel & champagne center cap
      ctx.strokeStyle = '#aeb4bb';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#151719';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#b99a68';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    function drawCarSilhouette(ctx, wheelAngle, isReflection) {
      ctx.save();
      if (isReflection) {
        ctx.globalAlpha = 0.22;
      }

      // Main sculpted GT Sedan Body (facing left)
      const bodyGrad = ctx.createLinearGradient(0, -105, 0, 2);
      bodyGrad.addColorStop(0, '#5a616b');
      bodyGrad.addColorStop(0.28, '#2b3038');
      bodyGrad.addColorStop(0.65, '#17191d');
      bodyGrad.addColorStop(1, '#262a30');
      ctx.fillStyle = bodyGrad;

      ctx.beginPath();
      ctx.moveTo(-228, -22); // Front bumper lip
      ctx.bezierCurveTo(-234, -42, -214, -56, -158, -62); // Hood nose
      ctx.lineTo(-86, -68); // Base of windshield
      ctx.bezierCurveTo(-46, -102, 26, -106, 94, -98); // Fastback roofline
      ctx.lineTo(186, -66); // Rear deck
      ctx.bezierCurveTo(222, -62, 232, -46, 226, -20); // Rear bumper
      ctx.lineTo(192, -16);
      ctx.lineTo(-194, -16);
      ctx.closePath();
      ctx.fill();

      if (!isReflection) {
        // Metallic body highlight along beltline
        ctx.strokeStyle = 'rgba(225, 230, 236, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-210, -48);
        ctx.bezierCurveTo(-80, -56, 80, -58, 218, -50);
        ctx.stroke();

        // Tinted cabin glasshouse
        const glassGrad = ctx.createLinearGradient(-80, -98, 120, -64);
        glassGrad.addColorStop(0, '#0d1014');
        glassGrad.addColorStop(0.42, '#414b57');
        glassGrad.addColorStop(0.55, '#12151a');
        glassGrad.addColorStop(1, '#222830');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.moveTo(-76, -64);
        ctx.bezierCurveTo(-40, -96, 26, -98, 86, -92);
        ctx.lineTo(148, -66);
        ctx.closePath();
        ctx.fill();

        // Chrome window trim & B-pillar
        ctx.strokeStyle = '#aeb4bb';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#151719';
        ctx.fillRect(10, -94, 8, 28);

        // Door shut-lines & flush handle
        ctx.strokeStyle = 'rgba(10, 12, 14, 0.65)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(14, -64);
        ctx.lineTo(12, -20);
        ctx.stroke();
        ctx.fillStyle = '#b99a68';
        ctx.fillRect(28, -54, 16, 3);

        // Side mirror
        ctx.fillStyle = '#292d32';
        ctx.beginPath();
        ctx.ellipse(-66, -60, 11, 6, -0.15, 0, Math.PI * 2);
        ctx.fill();

        // LED Headlight & Tail-light
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-222, -46);
        ctx.lineTo(-194, -50);
        ctx.lineTo(-200, -42);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#d9383a';
        ctx.beginPath();
        ctx.roundRect(212, -52, 14, 6, 2);
        ctx.fill();
      }

      // Wheel arches
      ctx.fillStyle = '#090a0c';
      ctx.beginPath();
      ctx.arc(-138, -22, 39, Math.PI, 0);
      ctx.arc(138, -22, 39, Math.PI, 0);
      ctx.fill();

      // Wheels (rolling naturally)
      drawWheel(ctx, -138, -22, 33, wheelAngle);
      drawWheel(ctx, 138, -22, 33, wheelAngle);

      ctx.restore();
    }

    let prevCarX = null;
    let wheelAngle = 0;

    return {
      duration: 2.5,
      render(ctx, t, dt, p) {
        const roadY = H * 0.74;

        // Sleek studio-highway twilight backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, roadY);
        bg.addColorStop(0, '#0b0c0e');
        bg.addColorStop(0.65, '#191c21');
        bg.addColorStop(1, '#2a241e');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, roadY);

        // Champagne automotive rim glow
        const studioGlow = ctx.createRadialGradient(W * 0.5, roadY - 80, 20, W * 0.5, roadY - 80, W * 0.52);
        studioGlow.addColorStop(0, 'rgba(185, 154, 104, 0.22)');
        studioGlow.addColorStop(1, 'rgba(185, 154, 104, 0)');
        ctx.fillStyle = studioGlow;
        ctx.fillRect(0, 0, W, roadY);

        // Subtle passing architectural light streaks
        streaks.forEach((st) => {
          st.x += st.speed * dt;
          if (st.x > W + st.len) st.x = -st.len;
          ctx.strokeStyle = `rgba(210, 185, 140, ${st.alpha})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(st.x, st.y);
          ctx.lineTo(st.x + st.len, st.y);
          ctx.stroke();
        });

        // Wet asphalt road surface
        const roadGrad = ctx.createLinearGradient(0, roadY, 0, H);
        roadGrad.addColorStop(0, '#141619');
        roadGrad.addColorStop(0.4, '#1b1e23');
        roadGrad.addColorStop(1, '#090a0c');
        ctx.fillStyle = roadGrad;
        ctx.fillRect(0, roadY, W, H - roadY);

        // Road horizon champagne accent line
        ctx.fillStyle = 'rgba(185, 154, 104, 0.38)';
        ctx.fillRect(0, roadY, W, 1.5);

        // Car horizontal movement & exact locked wheel rotation
        const scale = clamp(Math.min(W * 0.00145, H * 0.0023), 0.72, 1.75);
        const halfLen = 240 * scale;
        const easeP = easeInOutCubic(p);
        const carX = lerp(W + halfLen, -halfLen, easeP);

        if (prevCarX !== null) {
          const dx = prevCarX - carX; // Positive moving left
          const wheelR = 33 * scale;
          wheelAngle -= dx / wheelR;
        }
        prevCarX = carX;

        // Subtle suspension compression during acceleration
        const suspY = (Math.sin(p * Math.PI) * -2.2 + Math.sin(t * 9) * 0.6) * scale;
        const suspPitch = Math.sin(p * Math.PI * 2) * 0.006;

        // Wet asphalt mirror reflection below roadY
        ctx.save();
        ctx.translate(carX, roadY + 12 * scale - suspY);
        ctx.scale(scale, -scale * 0.55);
        drawCarSilhouette(ctx, wheelAngle, true);
        ctx.restore();

        // Ground contact shadow directly beneath tyres & chassis
        const shadow = ctx.createRadialGradient(carX, roadY + 2, 20 * scale, carX, roadY + 2, 240 * scale);
        shadow.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
        shadow.addColorStop(0.75, 'rgba(0, 0, 0, 0.45)');
        shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = shadow;
        ctx.beginPath();
        ctx.ellipse(carX, roadY + 3, 245 * scale, 18 * scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Headlight volumetric beam across road
        ctx.save();
        const beamX = carX - 222 * scale;
        const beamY = roadY - 35 * scale + suspY;
        const beamGrad = ctx.createLinearGradient(beamX, beamY, beamX - 360 * scale, beamY + 40 * scale);
        beamGrad.addColorStop(0, 'rgba(255, 250, 235, 0.42)');
        beamGrad.addColorStop(0.5, 'rgba(255, 245, 220, 0.12)');
        beamGrad.addColorStop(1, 'rgba(255, 245, 220, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(beamX, beamY);
        ctx.lineTo(beamX - 380 * scale, roadY - 60 * scale);
        ctx.lineTo(beamX - 380 * scale, roadY + 35 * scale);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Main Luxury Car
        ctx.save();
        ctx.translate(carX, roadY + 11 * scale + suspY);
        ctx.rotate(suspPitch);
        ctx.scale(scale, scale);
        drawCarSilhouette(ctx, wheelAngle, false);
        ctx.restore();
      }
    };
  }

  // ------------------------------------------------------------------------
  // SHARED TRANSITION RUNNER
  // ------------------------------------------------------------------------
  const SCENES = {
    ahungalla: createTurtleScene,
    peacock: createElephantScene,
    chalana: createBoatScene,
    auto: createAutoScene
  };

  function play(type, targetHref) {
    const factory = SCENES[type];
    if (!factory) {
      window.location.href = targetHref;
      return;
    }

    // Prefetch destination HTML while the transition plays
    if (!document.querySelector(`link[rel="prefetch"][href="${targetHref}"]`)) {
      const prefetch = document.createElement('link');
      prefetch.rel = 'prefetch';
      prefetch.href = targetHref;
      prefetch.as = 'document';
      document.head.appendChild(prefetch);
    }

    const overlay = document.createElement('div');
    overlay.className = 'cinematic-transition-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    const canvas = document.createElement('canvas');
    canvas.className = 'cinematic-transition-canvas';
    overlay.appendChild(canvas);
    document.body.appendChild(overlay);

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scene = factory(W, H);
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = null;

    function frame(now) {
      const elapsed = (now - startTime) / 1000;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const p = clamp(elapsed / scene.duration, 0, 1);

      ctx.clearRect(0, 0, W, H);
      scene.render(ctx, elapsed, dt, p);

      // Gentle initial fade-in (first 180ms)
      if (elapsed < 0.18) {
        overlay.style.opacity = String(easeOutQuad(elapsed / 0.18));
      } else {
        overlay.style.opacity = '1';
      }

      if (p >= 1) {
        cancelAnimationFrame(rafId);
        // Immediate navigation with zero extra timeout or blank screen
        window.location.href = targetHref;
        return;
      }

      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
  }

  window.VoyageTransitions = { play };
})();
