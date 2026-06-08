'use client'

import { useRef, useMemo, Suspense, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, RoundedBox, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

// ─── Geometry constants ────────────────────────────────────────────────────
const CUBELET = 0.82      // size of each small cube
const SPACING = 0.86      // tighter gap for the Resend look

// ─── Move sequence (loops infinitely) ─────────────────────────────────────
const MOVES: { ax: THREE.Vector3; layer: number; dir: number }[] = [
  { ax: new THREE.Vector3(0, 1, 0), layer:  1, dir:  1 },  // U
  { ax: new THREE.Vector3(1, 0, 0), layer:  1, dir:  1 },  // R
  { ax: new THREE.Vector3(0, 0, 1), layer:  1, dir:  1 },  // F
  { ax: new THREE.Vector3(0, 1, 0), layer: -1, dir: -1 },  // D
  { ax: new THREE.Vector3(1, 0, 0), layer: -1, dir: -1 },  // L
  { ax: new THREE.Vector3(0, 0, 1), layer: -1, dir: -1 },  // B
  { ax: new THREE.Vector3(0, 1, 0), layer:  0, dir:  1 },  // M
  { ax: new THREE.Vector3(1, 0, 0), layer:  0, dir: -1 },  // E
  { ax: new THREE.Vector3(0, 1, 0), layer:  1, dir: -1 },  // U'
  { ax: new THREE.Vector3(1, 0, 0), layer:  1, dir: -1 },  // R'
  { ax: new THREE.Vector3(0, 0, 1), layer:  1, dir: -1 },  // F'
  { ax: new THREE.Vector3(0, 1, 0), layer: -1, dir:  1 },  // D'
]

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

interface MousePos { x: number; y: number }

// ─── Materials ─────────────────────────────────────────────────────────────
// The official Resend cube uses varied monochromatic dark textures (some matte, some glossy)
const premiumMaterials = [
  new THREE.MeshPhysicalMaterial({ color: '#111111', metalness: 0.8, roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.1, emissive: '#ffffff', emissiveIntensity: 0 }), // glossy
  new THREE.MeshPhysicalMaterial({ color: '#161616', metalness: 0.9, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0 }),  // brushed/matte
  new THREE.MeshPhysicalMaterial({ color: '#0a0a0a', metalness: 0.6, roughness: 0.6, clearcoat: 0.0, emissive: '#ffffff', emissiveIntensity: 0 }), // ultra matte
]

// ─── The animated 3×3×3 Rubik's cube ──────────────────────────────────────
function RubiksCube({ mousePos }: { mousePos: MousePos }) {
  const groupRef  = useRef<THREE.Group>(null!)
  const meshRefs  = useRef<(THREE.Mesh | null)[]>(new Array(27).fill(null))
  const [hovered, setHovered] = useState(false)
  const targetRotationX = useRef(0.25)
  const targetRotationY = useRef(0)

  // Generate 27 cubelets with a deterministic random material index
  const cubelets = useMemo(() => {
    const arr: { gx: number; gy: number; gz: number; matIdx: number }[] = []
    let i = 0
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++) {
          arr.push({ gx: x, gy: y, gz: z, matIdx: (i * 7) % premiumMaterials.length })
          i++
        }
    return arr
  }, [])

  const grid = useRef(cubelets.map(c => new THREE.Vector3(c.gx, c.gy, c.gz)))

  const anim = useRef({
    idle: true, pause: 0,
    PAUSE_SEC: 1.5, MOVE_SEC: 0.6, // slightly slower for a more majestic feel
    moveIdx: 0, t: 0,
    move: MOVES[0],
    affected: [] as number[],
    snapPos:  [] as THREE.Vector3[],
    snapQuat: [] as THREE.Quaternion[],
  })

  const beginMove = () => {
    const a = anim.current
    const move = MOVES[a.moveIdx % MOVES.length]
    a.move = move; a.t = 0; a.idle = false; a.moveIdx++

    a.affected = grid.current
      .map((p, i) => {
        const coord = Math.round(move.ax.x ? p.x : move.ax.y ? p.y : p.z)
        return coord === move.layer ? i : -1
      })
      .filter(i => i !== -1)

    a.snapPos  = a.affected.map(i => meshRefs.current[i]!.position.clone())
    a.snapQuat = a.affected.map(i => meshRefs.current[i]!.quaternion.clone())
  }

  useFrame((state, delta) => {
    if (!groupRef.current) return

    // Smooth floating animation
    const floatY = Math.sin(state.clock.elapsedTime * 1.5) * 0.12;
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, floatY, 0.05);

    // Target rotation based on mouse pos and base ambient rotation for smooth parallax
    targetRotationY.current = state.clock.elapsedTime * 0.1 + mousePos.x * 0.6;
    targetRotationX.current = Math.sin(state.clock.elapsedTime * 0.15) * 0.09 + 0.25 - mousePos.y * 0.5;

    // Lerp rotation for buttery smoothness
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotationY.current, 0.08);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotationX.current, 0.08);

    // Soft glow on hover
    const targetEmissive = hovered ? 0.15 : 0;
    premiumMaterials.forEach(mat => {
      mat.emissive.setHex(0xa0a0a0);
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, 0.1);
    });

    const a = anim.current

    if (a.idle) {
      a.pause += delta
      if (a.pause >= a.PAUSE_SEC) { a.pause = 0; beginMove() }
      return
    }

    a.t += delta / a.MOVE_SEC
    const progress = Math.min(a.t, 1)
    const angle    = easeInOutCubic(progress) * (Math.PI / 2) * a.move.dir
    const q        = new THREE.Quaternion().setFromAxisAngle(a.move.ax, angle)

    a.affected.forEach((idx, j) => {
      const mesh = meshRefs.current[idx]
      if (!mesh) return
      mesh.position.copy(a.snapPos[j]).applyQuaternion(q)
      mesh.quaternion.copy(a.snapQuat[j]).premultiply(q)
    })

    if (progress >= 1) {
      a.affected.forEach(idx => {
        const mesh = meshRefs.current[idx]
        if (!mesh) return
        mesh.position.x = Math.round(mesh.position.x / SPACING) * SPACING
        mesh.position.y = Math.round(mesh.position.y / SPACING) * SPACING
        mesh.position.z = Math.round(mesh.position.z / SPACING) * SPACING
        grid.current[idx].set(
          Math.round(mesh.position.x / SPACING),
          Math.round(mesh.position.y / SPACING),
          Math.round(mesh.position.z / SPACING),
        )
      })
      a.idle = true; a.pause = 0
    }
  })

  return (
    <group 
      ref={groupRef}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {cubelets.map((c, i) => (
        // RoundedBox for those premium chamfered edges
        <RoundedBox
          key={i}
          ref={m => { meshRefs.current[i] = m }}
          position={[c.gx * SPACING, c.gy * SPACING, c.gz * SPACING]}
          args={[CUBELET, CUBELET, CUBELET]}
          radius={0.04}
          smoothness={4}
          material={premiumMaterials[c.matIdx]}
        />
      ))}
    </group>
  )
}

// ─── Canvas wrapper ────────────────────────────────────────────────────────
export default function HeroCube({ mousePos }: { mousePos: MousePos }) {
  return (
    <div
      id="hero-cube-canvas"
      aria-hidden="true"
      style={{ width: '100%', height: '100%', minHeight: '520px' }}
    >
      <Canvas
        camera={{ position: [4.2, 3.2, 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true }} // transparent so the section background glow shows through
        dpr={[1, 1.5]}
        style={{ width: '100%', height: '100%' }}
      >
        <Suspense fallback={null}>
          {/* 
            Lighting for the Resend dark premium look:
            - Low ambient light
            - Strong key light from top left
            - Bright spot light pointing directly at it
          */}
          <ambientLight intensity={0.2} />
          <directionalLight position={[-5, 5, 5]} intensity={5} color="#ffffff" />
          <directionalLight position={[5, -5, -5]} intensity={1} color="#555555" />
          <spotLight
            position={[-2, 6, 2]}
            angle={0.4}
            penumbra={1}
            intensity={4}
            color="#ffffff"
          />

          {/* Essential for metallic reflections on black materials */}
          <Environment preset="city" />

          <RubiksCube mousePos={mousePos} />
          
          {/* Depth and reflections on the floor */}
          <ContactShadows position={[0, -2.5, 0]} opacity={0.6} scale={10} blur={2.5} far={4} color="#000000" />
        </Suspense>
      </Canvas>
    </div>
  )
}
