import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight, 
  Gamepad2, 
  Play, 
  RotateCcw, 
  Compass, 
  Footprints, 
  Eye 
} from 'lucide-react';
import { playClickSound, playFootstepSound } from '../utils/audioSystem';

const ThreeCanvas = ({ consoles, onSelectConsole }) => {
  const mountRef = useRef(null);
  const [nearestConsole, setNearestConsole] = useState(null);
  const [playerCoords, setPlayerCoords] = useState({ x: 0, z: 20 });
  const [isMobile, setIsMobile] = useState(false);

  // Input state refs (tidak memicu re-render tiap frame agar 60 FPS mentok)
  const keysPressed = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
  });

  const playerPos = useRef(new THREE.Vector3(0, 1.8, 20));
  const playerRotation = useRef(0); // Yaw angle in radians

  // Deteksi perangkat mobile/touch
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768 || 'ontouchstart' in window);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (!mountRef.current || !consoles || consoles.length === 0) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // 1. Scene & Camera (Player Eyes)
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070810, 0.007);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.copy(playerPos.current);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    mountRef.current.appendChild(renderer.domElement);

    // 2. Lighting (Megah & Terang)
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);

    const mainSun = new THREE.DirectionalLight(0xffffff, 1.8);
    mainSun.position.set(0, 25, 20);
    scene.add(mainSun);

    // 3. Spacious Neon Cyber Grid Floor (140x140)
    const gridHelper = new THREE.GridHelper(160, 80, 0x00f0ff, 0x1e293b);
    gridHelper.position.y = 0;
    scene.add(gridHelper);

    // Floor subtle glow plane
    const floorGeo = new THREE.PlaneGeometry(160, 160);
    const floorMat = new THREE.MeshBasicMaterial({
      color: 0x080a14,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = Math.PI / 2;
    floorMesh.position.y = -0.05;
    scene.add(floorMesh);

    // 4. Floating Cyber Dust Particles
    const particleCount = 700;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    const particleCols = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x00f0ff);
    const color2 = new THREE.Color(0xa855f7);
    const color3 = new THREE.Color(0x38bdf8);

    for (let i = 0; i < particleCount; i++) {
      particlePos[i * 3] = (Math.random() - 0.5) * 120;
      particlePos[i * 3 + 1] = Math.random() * 25 + 0.5;
      particlePos[i * 3 + 2] = (Math.random() - 0.5) * 120;

      const c = Math.random() < 0.5 ? color1 : (Math.random() < 0.8 ? color2 : color3);
      particleCols[i * 3] = c.r;
      particleCols[i * 3 + 1] = c.g;
      particleCols[i * 3 + 2] = c.b;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleCols, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // 5. MAPPING 26 CONSOLES SEBAGAI STAND PEDESTAL LUAS & LEGA
    // Tata letak luas berbentuk Galeri Pameran Mega (5 Zona Lorong Luas berjarak 10-14 unit)
    const cardMeshes = [];
    const cardWidth = 3.2;
    const cardHeight = 4.6;
    const cardDepth = 0.12;

    // Helper membuat canvas texture kartu console
    const createConsoleCardTexture = (consoleItem) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');

      const renderCardGraphics = () => {
        // Gradient Latar Gelap
        const grad = ctx.createLinearGradient(0, 0, 512, 720);
        grad.addColorStop(0, '#161c33');
        grad.addColorStop(0.5, '#0e1222');
        grad.addColorStop(1, '#080a13');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 720);

        // Scanlines
        ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        for (let y = 0; y < 720; y += 4) {
          ctx.fillRect(0, y, 512, 2);
        }

        // Bingkai Neon Tebal Sesuai Warna Console
        ctx.strokeStyle = consoleItem.themeColor || '#00f0ff';
        ctx.lineWidth = 18;
        ctx.strokeRect(9, 9, 494, 702);

        // Garis aksen dalam
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 3;
        ctx.strokeRect(24, 24, 464, 672);

        // Header: Manufacturer & Release Year
        ctx.fillStyle = consoleItem.themeColor || '#00f0ff';
        ctx.font = 'bold 28px "Orbitron", sans-serif';
        ctx.fillText(consoleItem.manufacturer.toUpperCase(), 36, 72);

        if (consoleItem.releaseYear) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.fillRect(380, 42, 96, 38);
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 22px "Orbitron", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(String(consoleItem.releaseYear), 428, 70);
          ctx.textAlign = 'left';
        }

        // Box Display Logo di Tengah
        ctx.fillStyle = 'rgba(5, 7, 15, 0.92)';
        ctx.fillRect(36, 120, 440, 290);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(36, 120, 440, 290);

        // Logo Fallback Vektor jika belum termuat
        ctx.textAlign = 'center';
        ctx.font = '900 58px "Orbitron", sans-serif';
        ctx.fillStyle = consoleItem.themeColor || '#00f0ff';
        ctx.fillText(consoleItem.shortName, 256, 260);

        // Subtitle badge
        ctx.font = 'bold 24px "Rajdhani", sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(consoleItem.generation || 'Retro Gaming', 256, 310);
        ctx.textAlign = 'left';

        // Nama Console
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 40px "Orbitron", sans-serif';
        ctx.fillText(consoleItem.shortName, 36, 465);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 24px "Rajdhani", sans-serif';
        ctx.fillText(consoleItem.name, 36, 502);

        // Badge Jumlah Game
        const count = consoleItem.gameLinks?.length || 1;
        ctx.fillStyle = consoleItem.themeColor || '#00f0ff';
        ctx.font = 'bold 22px "Rajdhani", sans-serif';
        ctx.fillText(`⚡ ${count} Game Siap Dimainkan`, 36, 542);

        // Deskripsi
        ctx.fillStyle = '#94a3b8';
        ctx.font = '20px "Rajdhani", sans-serif';
        const d = consoleItem.description || '';
        ctx.fillText(d.length > 46 ? d.substring(0, 46) + '...' : d, 36, 578);

        // Tombol Aksi Bawah
        ctx.fillStyle = consoleItem.themeColor || '#00f0ff';
        ctx.fillRect(36, 620, 440, 56);
        ctx.fillStyle = '#070810';
        ctx.font = 'bold 26px "Orbitron", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('▶ DEKATI & KLIK MAIN', 256, 656);
        ctx.textAlign = 'left';
      };

      renderCardGraphics();

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.needsUpdate = true;

      // Muat gambar logo resmi dari CDN jika ada
      const targetLogo = consoleItem.logoUrl || consoleItem.coverImage;
      if (targetLogo) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            renderCardGraphics();
            const boxX = 36;
            const boxY = 120;
            const boxW = 440;
            const boxH = 290;

            const maxW = boxW * 0.82;
            const maxH = boxH * 0.78;
            let drawW = img.width;
            let drawH = img.height;
            const scale = Math.min(maxW / drawW, maxH / drawH);
            drawW *= scale;
            drawH *= scale;

            const posX = boxX + (boxW - drawW) / 2;
            const posY = boxY + (boxH - drawH) / 2;

            ctx.drawImage(img, posX, posY, drawW, drawH);
            texture.needsUpdate = true;
          } catch (e) {}
        };
        img.src = targetLogo;
      }

      return texture;
    };

    // Distribusi posisi 26 konsol di area pameran yang SANGAT LEGA (jarak 10-14 unit)
    // 5 Baris Berjarak: Z dari 12, 0, -12, -24, -36 dan X dari -25 sampai +25
    const columnsPerRow = 5;
    const spacingX = 12;
    const spacingZ = 13;

    consoles.forEach((c, idx) => {
      const row = Math.floor(idx / columnsPerRow);
      const col = idx % columnsPerRow;

      const posX = (col - (columnsPerRow - 1) / 2) * spacingX;
      const posZ = 10 - row * spacingZ;
      const posY = cardHeight / 2 + 0.4; // Berdiri di atas pedestal lantai

      const geometry = new THREE.BoxGeometry(cardWidth, cardHeight, cardDepth);
      const canvasTexture = createConsoleCardTexture(c);

      const cardMat = new THREE.MeshStandardMaterial({
        map: canvasTexture,
        roughness: 0.15,
        metalness: 0.1,
        emissive: new THREE.Color(c.themeColor || '#00f0ff'),
        emissiveIntensity: 0.35,
        side: THREE.DoubleSide,
      });

      const sideMat = new THREE.MeshStandardMaterial({
        color: 0x161b30,
        roughness: 0.2,
      });

      const materials = [
        sideMat, sideMat, sideMat, sideMat, cardMat, cardMat
      ];

      const card = new THREE.Mesh(geometry, materials);
      card.position.set(posX, posY, posZ);
      card.userData = { console: c, index: idx };

      // Pedestal panggung lantai neon kotak
      const baseGeo = new THREE.BoxGeometry(cardWidth + 0.8, 0.4, cardWidth + 0.8);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x0d1122,
        roughness: 0.2,
        emissive: new THREE.Color(c.themeColor || '#00f0ff'),
        emissiveIntensity: 0.2,
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.set(posX, 0.2, posZ);
      scene.add(baseMesh);

      // Glowing Neon Ring di dasar pedestal
      const ringGeo = new THREE.RingGeometry(cardWidth * 0.7, cardWidth * 0.85, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(c.themeColor || '#00f0ff'),
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.set(posX, 0.42, posZ);
      scene.add(ringMesh);

      // PointLight tematik di atas setiap kartu konsol
      const spotLight = new THREE.PointLight(new THREE.Color(c.themeColor || '#00f0ff'), 2.5, 12);
      spotLight.position.set(posX, posY + 2.5, posZ + 1.5);
      scene.add(spotLight);

      scene.add(card);
      cardMeshes.push(card);
    });

    // 6. Keyboard & Controls Handler (Minecraft Style WASD + Arrow Keys)
    const onKeyDown = (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') keysPressed.current.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') keysPressed.current.backward = true;
      if (code === 'KeyA') keysPressed.current.left = true;
      if (code === 'KeyD') keysPressed.current.right = true;
      if (code === 'ArrowLeft') keysPressed.current.turnLeft = true;
      if (code === 'ArrowRight') keysPressed.current.turnRight = true;

      // Spacebar atau Enter membuka konsol terdekat
      if (code === 'Space' || code === 'Enter' || code === 'KeyE') {
        if (nearestConsole && onSelectConsole) {
          playClickSound();
          onSelectConsole(nearestConsole);
        }
      }
    };

    const onKeyUp = (e) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') keysPressed.current.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') keysPressed.current.backward = false;
      if (code === 'KeyA') keysPressed.current.left = false;
      if (code === 'KeyD') keysPressed.current.right = false;
      if (code === 'ArrowLeft') keysPressed.current.turnLeft = false;
      if (code === 'ArrowRight') keysPressed.current.turnRight = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Mouse Drag untuk Look Around (Melihat Sekeliling)
    let isDragging = false;
    let prevMouseX = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        playerRotation.current -= deltaX * 0.005;
        prevMouseX = e.clientX;
      }
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    // Raycast Click langsung pada kartu
    const raycaster = new THREE.Raycaster();
    const clickMouse = new THREE.Vector2();

    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      clickMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      clickMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(clickMouse, camera);
      const intersects = raycaster.intersectObjects(cardMeshes);

      if (intersects.length > 0) {
        const consoleData = intersects[0].object.userData.console;
        if (consoleData && onSelectConsole) {
          playClickSound();
          onSelectConsole(consoleData);
        }
      }
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('pointerdown', onPointerDown);
    domElement.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElement.addEventListener('click', onClick);

    // 7. Gameloop 60 FPS (Fisika Berjalan & Rotasi Pemain)
    let animationFrameId;
    const clock = new THREE.Clock();
    const moveSpeed = 12.0; // unit per detik
    const turnSpeed = 2.4;  // radian per detik
    let lastFootstepTime = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Putar arah pandang (Turn Left / Right)
      if (keysPressed.current.turnLeft) {
        playerRotation.current += turnSpeed * delta;
      }
      if (keysPressed.current.turnRight) {
        playerRotation.current -= turnSpeed * delta;
      }

      // Vektor Arah Pandang Pemain
      const forwardDir = new THREE.Vector3(
        -Math.sin(playerRotation.current),
        0,
        -Math.cos(playerRotation.current)
      );
      const rightDir = new THREE.Vector3(
        Math.cos(playerRotation.current),
        0,
        -Math.sin(playerRotation.current)
      );

      // Pergerakan Maju / Mundur / Strafe
      let isMoving = false;
      if (keysPressed.current.forward) {
        playerPos.current.addScaledVector(forwardDir, moveSpeed * delta);
        isMoving = true;
      }
      if (keysPressed.current.backward) {
        playerPos.current.addScaledVector(forwardDir, -moveSpeed * delta);
        isMoving = true;
      }
      if (keysPressed.current.left) {
        playerPos.current.addScaledVector(rightDir, -moveSpeed * delta);
        isMoving = true;
      }
      if (keysPressed.current.right) {
        playerPos.current.addScaledVector(rightDir, moveSpeed * delta);
        isMoving = true;
      }

      // SFX Footstep saat berjalan mode Minecraft
      if (isMoving) {
        const now = performance.now();
        if (now - lastFootstepTime > 320) {
          playFootstepSound();
          lastFootstepTime = now;
        }
      }

      // Batasi agar pemain tetap di dalam arena galeri
      playerPos.current.x = Math.max(-50, Math.min(50, playerPos.current.x));
      playerPos.current.z = Math.max(-65, Math.min(35, playerPos.current.z));

      // Update Posisi & Rotasi Kamera
      camera.position.x = playerPos.current.x;
      camera.position.y = 1.8; // Tinggi mata pemain
      camera.position.z = playerPos.current.z;

      const lookTarget = new THREE.Vector3().copy(playerPos.current).add(forwardDir);
      camera.lookAt(lookTarget);

      // Cari Konsol Terdekat dari Posisi Pemain
      let closest = null;
      let minDistance = Infinity;

      cardMeshes.forEach((mesh) => {
        const d = playerPos.current.distanceTo(mesh.position);
        if (d < minDistance) {
          minDistance = d;
          closest = mesh.userData.console;
        }

        // Efek kartu menghadap santai ke arah pemain jika dalam jarak 18 unit
        if (d < 18) {
          mesh.lookAt(playerPos.current.x, mesh.position.y, playerPos.current.z);
        }
      });

      // Jika jarak di bawah 7 unit, anggap sedang berada di depan konsol tersebut
      if (minDistance < 7.5) {
        setNearestConsole(closest);
      } else {
        setNearestConsole(null);
      }

      setPlayerCoords({
        x: Math.round(playerPos.current.x),
        z: Math.round(playerPos.current.z),
      });

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mountRef.current) return;
      const newW = mountRef.current.clientWidth;
      const newH = mountRef.current.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      domElement.removeEventListener('pointerdown', onPointerDown);
      domElement.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElement.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);

      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [consoles, onSelectConsole]);

  const handleTeleportStart = () => {
    playerPos.current.set(0, 1.8, 20);
    playerRotation.current = 0;
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full h-full cursor-crosshair" />

      {/* Guide HUD Bantuan Tombol Keyboard (Desktop) */}
      <div className="absolute top-4 left-4 z-20 hidden md:block">
        <div className="glass-panel px-4 py-2.5 rounded-2xl border border-cyan-500/30 shadow-lg text-xs font-tech space-y-1">
          <p className="font-orbitron font-bold text-cyan-300 flex items-center gap-1.5">
            <Footprints className="w-4 h-4 text-amber-400" />
            <span>KONTROL JALAN BEBAS (MINECRAFT STYLE)</span>
          </p>
          <p className="text-slate-300">
            • Gunakan <strong>Tombol Panah (▲ ▼ ◄ ►)</strong> atau <strong>W, A, S, D</strong> untuk berjalan & memutar.
          </p>
          <p className="text-slate-400">
            • Drag mouse untuk melihat sekeliling • Dekati kartu & tekan <strong>SPACE / Klik</strong> untuk main.
          </p>
        </div>
      </div>

      {/* Koordinat & Reset Posisi (Pojok Kiri Bawah) */}
      <div className="absolute bottom-6 left-6 z-20 hidden sm:flex items-center gap-2">
        <div className="glass-panel px-3 py-1.5 rounded-xl border border-slate-800 text-[11px] font-tech text-slate-400">
          📍 Posisi: X: {playerCoords.x}, Z: {playerCoords.z}
        </div>
        <button
          onClick={handleTeleportStart}
          className="glass-panel px-3 py-1.5 rounded-xl border border-cyan-500/40 text-cyan-300 text-xs font-orbitron font-semibold flex items-center gap-1 hover:bg-cyan-950/60 cursor-pointer"
          title="Kembali ke Pintu Masuk Galeri"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Mulai Ulang Posisi</span>
        </button>
      </div>

      {/* Pop-up PROMPT INTERAKSI KONSOL TERDEKAT (Saat pemain berada dekat konsol) */}
      {nearestConsole && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-30 animate-in zoom-in-95 duration-150">
          <div className="glass-panel-glow px-6 py-3.5 rounded-2xl border-2 border-cyan-400 shadow-neon-cyan flex items-center gap-4">
            {nearestConsole.logoUrl ? (
              <img
                src={nearestConsole.logoUrl}
                alt={nearestConsole.shortName}
                className="h-10 max-w-16 object-contain filter drop-shadow-md"
              />
            ) : (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-orbitron font-bold text-white shadow-md"
                style={{ backgroundColor: nearestConsole.themeColor || '#00f0ff' }}
              >
                {nearestConsole.shortName}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <span className="font-orbitron font-black text-sm text-white">
                  {nearestConsole.name}
                </span>
                <span className="text-[10px] font-tech font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  {nearestConsole.manufacturer}
                </span>
              </div>
              <p className="text-xs text-amber-300 font-tech mt-0.5">
                ⚡ {nearestConsole.gameLinks?.length || 1} Game Siap Dimainkan
              </p>
            </div>

            <button
              onClick={() => {
                playClickSound();
                onSelectConsole(nearestConsole);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-purple-600 hover:from-cyan-300 hover:to-purple-500 text-black font-orbitron font-black text-xs rounded-xl shadow-neon-cyan flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95 cursor-pointer ml-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>BUKA MENU KONSOL</span>
            </button>
          </div>
        </div>
      )}

      {/* VIRTUAL D-PAD BUTTONS UNTUK HP / TOUCHSCREEN (Sesuai Permintaan User!) */}
      <div className="absolute bottom-6 left-6 z-30 flex flex-col items-center md:hidden select-none">
        {/* Tombol Atas (Maju) */}
        <button
          onTouchStart={() => (keysPressed.current.forward = true)}
          onTouchEnd={() => (keysPressed.current.forward = false)}
          onMouseDown={() => (keysPressed.current.forward = true)}
          onMouseUp={() => (keysPressed.current.forward = false)}
          className="w-14 h-14 bg-slate-900/90 active:bg-cyan-500 active:text-black text-cyan-400 rounded-2xl border-2 border-cyan-500/50 flex items-center justify-center shadow-lg active:scale-95 transition-all mb-2"
        >
          <ChevronUp className="w-7 h-7 stroke-[3]" />
        </button>

        {/* Baris Kiri - Bawah - Kanan */}
        <div className="flex items-center gap-2">
          {/* Putar Kiri */}
          <button
            onTouchStart={() => (keysPressed.current.turnLeft = true)}
            onTouchEnd={() => (keysPressed.current.turnLeft = false)}
            onMouseDown={() => (keysPressed.current.turnLeft = true)}
            onMouseUp={() => (keysPressed.current.turnLeft = false)}
            className="w-14 h-14 bg-slate-900/90 active:bg-cyan-500 active:text-black text-cyan-400 rounded-2xl border-2 border-cyan-500/50 flex items-center justify-center shadow-lg active:scale-95 transition-all"
          >
            <ChevronLeft className="w-7 h-7 stroke-[3]" />
          </button>

          {/* Mundur */}
          <button
            onTouchStart={() => (keysPressed.current.backward = true)}
            onTouchEnd={() => (keysPressed.current.backward = false)}
            onMouseDown={() => (keysPressed.current.backward = true)}
            onMouseUp={() => (keysPressed.current.backward = false)}
            className="w-14 h-14 bg-slate-900/90 active:bg-cyan-500 active:text-black text-cyan-400 rounded-2xl border-2 border-cyan-500/50 flex items-center justify-center shadow-lg active:scale-95 transition-all"
          >
            <ChevronDown className="w-7 h-7 stroke-[3]" />
          </button>

          {/* Putar Kanan */}
          <button
            onTouchStart={() => (keysPressed.current.turnRight = true)}
            onTouchEnd={() => (keysPressed.current.turnRight = false)}
            onMouseDown={() => (keysPressed.current.turnRight = true)}
            onMouseUp={() => (keysPressed.current.turnRight = false)}
            className="w-14 h-14 bg-slate-900/90 active:bg-cyan-500 active:text-black text-cyan-400 rounded-2xl border-2 border-cyan-500/50 flex items-center justify-center shadow-lg active:scale-95 transition-all"
          >
            <ChevronRight className="w-7 h-7 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Tombol Aksi HP (Pojok Kanan Bawah untuk Buka Game) */}
      {nearestConsole && (
        <div className="absolute bottom-6 right-6 z-30 md:hidden">
          <button
            onClick={() => {
              playClickSound();
              onSelectConsole(nearestConsole);
            }}
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-600 text-black font-orbitron font-black text-xs flex flex-col items-center justify-center shadow-neon-cyan border-2 border-white active:scale-95 transition-transform"
          >
            <Play className="w-6 h-6 fill-current" />
            <span className="text-[9px]">MENU</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ThreeCanvas;
