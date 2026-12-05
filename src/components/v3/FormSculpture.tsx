'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, DoubleSide } from 'three'
import type { Group } from 'three'
import './FormSculpture.css'

const SEGMENTS = 32
const BANDS = 4
const START = 0.12
const END = 0.6

type FormGeometry = {
  geometry: BufferGeometry
  rest: Float32Array
  relief: Float32Array
  creaseLines: BufferGeometry
  creaseSource: number[]
}

type FoldPoint = { x: number; y: number; z: number; relief: number; width: number }

const FOLDED_PATH: FoldPoint[] = [
  { x: -1.44, y: -0.96, z: 0.02, relief: 0.04, width: 0.33 },
  { x: -0.82, y: -0.58, z: 0.07, relief: 0.12, width: 0.49 },
  { x: -0.55, y: 0.02, z: 0.14, relief: 0.28, width: 0.55 },
  { x: -0.14, y: 0.73, z: 0.28, relief: 0.53, width: 0.39 },
  { x: 0.1, y: 1.38, z: 0.33, relief: 0.88, width: 0.56 },
  { x: 0.81, y: 0.96, z: 0.12, relief: 0.3, width: 0.58 },
  { x: 0.43, y: 0.22, z: 0.08, relief: 0.57, width: 0.37 },
  { x: 1.16, y: -0.18, z: 0.19, relief: 0.74, width: 0.54 },
  { x: 1.52, y: -0.8, z: 0.04, relief: 0.16, width: 0.29 },
]

function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(value: number) {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}

function samplePath(progress: number) {
  const pathPosition = clamp(progress) * (FOLDED_PATH.length - 1)
  const segment = Math.min(FOLDED_PATH.length - 2, Math.floor(pathPosition))
  const mix = pathPosition - segment
  const from = FOLDED_PATH[segment]
  const to = FOLDED_PATH[segment + 1]
  return {
    segment,
    mix,
    x: from.x * (1 - mix) + to.x * mix,
    y: from.y * (1 - mix) + to.y * mix,
    z: from.z * (1 - mix) + to.z * mix,
    fold: from.relief * (1 - mix) + to.relief * mix,
    width: from.width * (1 - mix) + to.width * mix,
  }
}

function makePoint(progress: number, cross: number, reliefAmount: number) {
  const point = samplePath(progress)
  const before = samplePath(clamp(progress - 0.004))
  const after = samplePath(clamp(progress + 0.004))
  const tangentX = after.x - before.x
  const tangentY = after.y - before.y
  const tangentLength = Math.hypot(tangentX, tangentY) || 1
  const normalX = -tangentY / tangentLength
  const normalY = tangentX / tangentLength
  const fold = point.fold * reliefAmount
  const crease = Math.sin(point.mix * Math.PI) * Math.cos((cross + 1) * Math.PI * 1.5)
  const span = point.width + 0.055 * cross * fold

  return [
    point.x + normalX * cross * span + fold * crease * normalX * 0.08,
    point.y + normalY * cross * span + fold * crease * normalY * 0.08,
    point.z + fold * 0.31 + fold * crease * 0.15 + cross * fold * 0.09,
  ] as const
}

function buildFormGeometry(): FormGeometry {
  const rows = SEGMENTS + 1
  const columns = BANDS + 1
  const rest = new Float32Array(rows * columns * 3)
  const relief = new Float32Array(rows * columns * 3)
  const indices: number[] = []

  for (let row = 0; row <= SEGMENTS; row += 1) {
    const progress = row / SEGMENTS
    for (let band = 0; band <= BANDS; band += 1) {
      const cross = (band / BANDS) * 2 - 1
      const offset = (row * columns + band) * 3
      const restPoint = makePoint(progress, cross, 0.2)
      const reliefPoint = makePoint(progress, cross, 1)
      rest[offset] = restPoint[0]
      rest[offset + 1] = restPoint[1]
      rest[offset + 2] = restPoint[2]
      relief[offset] = reliefPoint[0]
      relief[offset + 1] = reliefPoint[1]
      relief[offset + 2] = reliefPoint[2]
    }
  }

  for (let row = 0; row < SEGMENTS; row += 1) {
    for (let band = 0; band < BANDS; band += 1) {
      const a = row * columns + band
      const b = (row + 1) * columns + band
      const c = row * columns + band + 1
      const d = (row + 1) * columns + band + 1
      if ((row + band) % 2 === 0) indices.push(a, b, d, a, d, c)
      else indices.push(a, b, c, b, d, c)
    }
  }

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(rest), 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  // Two slim blue register marks follow real creases in the single sheet.
  const creaseRows = [Math.round(SEGMENTS * 0.25), Math.round(SEGMENTS * 0.69)]
  const creaseSource: number[] = []
  for (const row of creaseRows) {
    for (let band = 0; band < BANDS; band += 1) {
      creaseSource.push(row * columns + band, row * columns + band + 1)
    }
  }
  const creaseLines = new BufferGeometry()
  creaseLines.setAttribute('position', new BufferAttribute(new Float32Array(creaseSource.length * 3), 3))
  return { geometry, rest, relief, creaseLines, creaseSource }
}

export interface FormSculptureProps {
  /** A shared 0–1 progress value owned by the parent scene. */
  progressRef: MutableRefObject<number>
  /** Pause geometry updates when the shared scene is not visible. */
  active?: boolean
}

/**
 * One asymmetric titanium sheet with a folded rest pose. Its scroll window
 * approaches first, then deepens its relief, turns, and opens the final wing.
 * Lighting comes from the shared scene so this object composes in one Canvas.
 */
export function FormSculpture({ progressRef, active = true }: FormSculptureProps) {
  const groupRef = useRef<Group>(null)
  const form = useMemo(buildFormGeometry, [])

  useEffect(() => () => {
    form.geometry.dispose()
    form.creaseLines.dispose()
  }, [form])

  useFrame(() => {
    if (!active || !groupRef.current) return

    const sceneProgress = clamp(progressRef.current)
    const local = clamp((sceneProgress - START) / (END - START))
    const approach = smoothstep(local / 0.32)
    const reliefAmount = 0.2 + 0.8 * smoothstep((local - 0.32) / 0.43)
    const turn = smoothstep((local - 0.38) / 0.4)
    const wingOpen = smoothstep((local - 0.59) / 0.41)
    const settle = smoothstep((local - 0.82) / 0.18)
    const attribute = form.geometry.getAttribute('position') as BufferAttribute
    const positions = attribute.array as Float32Array
    const columns = BANDS + 1

    for (let vertex = 0; vertex < positions.length / 3; vertex += 1) {
      const row = Math.floor(vertex / columns)
      const progress = row / SEGMENTS
      const wingWeight = smoothstep((progress - 0.67) / 0.33)
      const source = vertex * 3
      const wingShift = wingOpen * wingWeight
      positions[source] = form.rest[source] + (form.relief[source] - form.rest[source]) * reliefAmount + 0.34 * wingShift
      positions[source + 1] = form.rest[source + 1] + (form.relief[source + 1] - form.rest[source + 1]) * reliefAmount
      positions[source + 2] = form.rest[source + 2] + (form.relief[source + 2] - form.rest[source + 2]) * reliefAmount + 0.17 * wingShift
    }
    attribute.needsUpdate = true
    form.geometry.computeVertexNormals()

    const creasePositions = form.creaseLines.getAttribute('position') as BufferAttribute
    const creaseArray = creasePositions.array as Float32Array
    for (let index = 0; index < form.creaseSource.length; index += 1) {
      const sourceOffset = form.creaseSource[index] * 3
      const targetOffset = index * 3
      creaseArray[targetOffset] = positions[sourceOffset]
      creaseArray[targetOffset + 1] = positions[sourceOffset + 1]
      creaseArray[targetOffset + 2] = positions[sourceOffset + 2] + 0.009
    }
    creasePositions.needsUpdate = true

    groupRef.current.scale.setScalar(1.07 + approach * 0.58)
    groupRef.current.rotation.x = 0.11 - settle * 0.1
    groupRef.current.rotation.y = turn * 0.68
    groupRef.current.rotation.z = Math.sin(local * Math.PI) * 0.035
    groupRef.current.position.x = 0.24 + approach * 0.12
    groupRef.current.position.y = Math.sin(approach * Math.PI) * 0.075
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={form.geometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#b8c2c9"
          metalness={0.74}
          roughness={0.27}
          clearcoat={0.78}
          clearcoatRoughness={0.21}
          side={DoubleSide}
          flatShading
        />
      </mesh>
      <lineSegments geometry={form.creaseLines}>
        <lineBasicMaterial color="#64c8ef" transparent opacity={0.7} depthWrite={false} />
      </lineSegments>
    </group>
  )
}

export interface FormSculptureFallbackProps {
  className?: string
  /** Leave visible for SSR, no-WebGL, and narrow-screen layouts. */
  visible?: boolean
}

/** Static art fallback for the shared scene, placed outside its Canvas. */
export function FormSculptureFallback({ className = '', visible = true }: FormSculptureFallbackProps) {
  return (
    <div
      className={`form-sculpture-fallback ${className}`.trim()}
      aria-hidden="true"
      data-visible={visible ? 'true' : 'false'}
    >
      <Image src="/v3/form-sculpture-fallback.svg" alt="" width={760} height={690} unoptimized priority />
    </div>
  )
}
