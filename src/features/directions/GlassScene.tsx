import { ContactShadows, Environment, Lightformer, Line, PresentationControls, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useReducedMotion } from 'motion/react'
import { useMemo, useRef, useState, type RefObject } from 'react'
import { BackSide, BoxGeometry, EdgesGeometry, MathUtils, Vector3, type Group, type Object3D } from 'three'
import type { TrendPoint } from '../../data/chart'
import { formatMoney } from '../../data/format'
import styles from './GlassScene.module.css'
import { shortYear } from './plain'

const TALLEST = 3.7
const STEP = 1.06
const WIDTH = 0.7
const PLINTH = 0.1

const CRACKS: [number, number][][] = [
  [[-0.42, 0.12], [-0.18, 0.02], [-0.06, 0.16], [0.16, -0.04], [0.42, 0.08]],
  [[-0.06, 0.16], [0.02, 0.42]],
  [[-0.18, 0.02], [-0.24, -0.42]],
  [[0.16, -0.04], [0.1, -0.24], [0.26, -0.42]],
]

/** Page elements that follow points in the scene: the value above a slab and the year below it. */
interface Anchors {
  value: Object3D | null
  year: Object3D | null
}

const spot = new Vector3()

/** Moves the ordinary page labels to match the scene, so text stays sharp, selectable and accessible. */
function LabelTracker({ anchors, labels }: { anchors: RefObject<Anchors[]>; labels: RefObject<HTMLDivElement | null> }) {
  useFrame(({ camera, size }) => {
    const place = (object: Object3D | null | undefined, element: Element | undefined) => {
      if (!object || !(element instanceof HTMLElement)) return
      object.getWorldPosition(spot).project(camera)
      const x = ((spot.x + 1) / 2) * size.width
      const y = ((1 - spot.y) / 2) * size.height
      element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
      element.style.visibility = 'visible'
    }
    anchors.current.forEach((anchor, index) => {
      const group = labels.current?.children[index]
      place(anchor.value, group?.children[0])
      place(anchor.year, group?.children[1])
    })
  })
  return null
}

const describe = (point: TrendPoint): string =>
  point.missing ? 'No accounts filed in this data' : point.revenue === null ? 'Not reported' : formatMoney(point.revenue)

interface SlabProps {
  point: TrendPoint
  x: number
  scale: number
  order: number
  raised: boolean
  still: boolean
  onAnchor: (kind: keyof Anchors, object: Object3D | null) => void
  onHover: (hovered: boolean) => void
  onSelect: () => void
}

function MissingOutline() {
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(WIDTH, 1.25, WIDTH)), [])
  return (
    <lineSegments
      geometry={edges}
      position={[0, 0.63, 0]}
      ref={(line) => {
        line?.computeLineDistances()
      }}
    >
      <lineDashedMaterial color="#40584f" dashSize={0.09} gapSize={0.07} />
    </lineSegments>
  )
}

/** See-through glass: a tinted back wall, a clearer front, and bright cut edges. */
function Glass({ height, tint }: { height: number; tint: string }) {
  const edges = useMemo(() => new EdgesGeometry(new BoxGeometry(WIDTH - 0.02, height, WIDTH - 0.02)), [height])
  const radius = Math.min(0.05, height / 2.2)
  return (
    <group position={[0, height / 2, 0]}>
      <RoundedBox args={[WIDTH, height, WIDTH]} radius={radius} smoothness={4} renderOrder={1}>
        <meshPhysicalMaterial color={tint} side={BackSide} transparent opacity={0.34} roughness={0.2} depthWrite={false} />
      </RoundedBox>
      <RoundedBox args={[WIDTH, height, WIDTH]} radius={radius} smoothness={4} renderOrder={3}>
        <meshPhysicalMaterial
          color={tint}
          transparent
          opacity={0.3}
          roughness={0.06}
          metalness={0.05}
          clearcoat={1}
          envMapIntensity={2.4}
          depthWrite={false}
        />
      </RoundedBox>
      <lineSegments geometry={edges} renderOrder={4}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.85} />
      </lineSegments>
    </group>
  )
}

function Slab({ point, x, scale, order, raised, still, onAnchor, onHover, onSelect }: SlabProps) {
  const lift = useRef<Group>(null)
  const grow = useRef<Group>(null)
  const age = useRef(0)
  const height = Math.max((point.revenue ?? 0) * scale, 0.012)
  const profit = (point.profit ?? 0) * scale
  const doubt = point.ifLikelyUnit !== null

  useFrame((_, delta) => {
    age.current += delta
    const target = raised ? 0.16 : 0
    if (lift.current) lift.current.position.y = still ? target : MathUtils.damp(lift.current.position.y, target, 9, delta)
    if (grow.current) {
      const progress = still ? 1 : MathUtils.clamp((age.current - 0.45 - order * 0.07) / 0.7, 0.001, 1)
      grow.current.scale.y = 1 - Math.pow(1 - progress, 3) || 0.001
    }
  })

  return (
    <group position={[x, 0, 0]}>
      <group
        ref={lift}
        onPointerOver={(event) => {
          event.stopPropagation()
          onHover(true)
        }}
        onPointerOut={() => onHover(false)}
        onClick={(event) => {
          event.stopPropagation()
          onSelect()
        }}
      >
        <RoundedBox args={[0.92, PLINTH, 0.92]} radius={0.04} position={[0, -PLINTH / 2, 0]}>
          <meshStandardMaterial color={doubt ? '#f2a63b' : '#ffffff'} roughness={0.35} transparent opacity={doubt ? 0.95 : 0.72} />
        </RoundedBox>
        {doubt &&
          CRACKS.map((crack, index) => (
            <Line key={index} points={crack.map(([cx, cz]): [number, number, number] => [cx, 0.034, cz])} color="#5c3500" lineWidth={2} />
          ))}
        {point.missing ? (
          <MissingOutline />
        ) : (
          <>
            <group ref={grow}>
              <Glass height={height} tint={doubt ? '#f7b04a' : '#7cc9ae'} />
              {profit > 0 && !doubt && (
                <RoundedBox args={[0.46, Math.max(profit, 0.012), 0.46]} radius={Math.min(0.04, profit / 2.2)} position={[0, profit / 2 + 0.004, 0]}>
                  <meshStandardMaterial color="#0f6b4f" emissive="#0f6b4f" emissiveIntensity={0.35} roughness={0.4} />
                </RoundedBox>
              )}
            </group>
            {profit < 0 && (
              <mesh position={[0, -PLINTH + profit / 2, 0]}>
                <boxGeometry args={[0.8, -profit, 0.8]} />
                <meshStandardMaterial color="#c2362b" emissive="#c2362b" emissiveIntensity={0.3} />
              </mesh>
            )}
          </>
        )}
        <object3D
          position={[0, point.missing ? 1.25 : height, 0]}
          ref={(object) => {
            onAnchor('value', object)
          }}
        />
      </group>
      <object3D
        position={[0, -0.2, 0.46]}
        ref={(object) => {
          onAnchor('year', object)
        }}
      />
    </group>
  )
}

interface Props {
  points: TrendPoint[]
  selectedYear: number
  onSelect: (year: number) => void
}

/** "The company in glass": height is revenue, the coloured core is profit on the same scale. */
export default function GlassScene({ points, selectedYear, onSelect }: Props) {
  const still = useReducedMotion() ?? false
  const scale = TALLEST / Math.max(1, ...points.map((point) => point.revenue ?? 0))
  const middle = (points.length - 1) / 2
  const [hovered, setHovered] = useState<number | null>(null)
  const labels = useRef<HTMLDivElement>(null)
  const anchors = useRef<Anchors[]>([])
  return (
    <div className={styles.scene}>
    <Canvas
      className={styles.canvas}
      aria-hidden
      dpr={[1, 1.75]}
      camera={{ position: [0, 3.1, 13.6], fov: 24 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 1.62, 0)
      }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[-5, 8, 6]} intensity={1.1} />
      <Environment resolution={256}>
        <color attach="background" args={['#8fb5a7']} />
        <Lightformer position={[0, 6, 2]} scale={[14, 1.6, 1]} rotation-x={Math.PI / 2} intensity={3} color="#ffffff" />
        <Lightformer position={[-7, 2, 3]} scale={[1.2, 7, 1]} rotation-y={Math.PI / 2} intensity={3} color="#ffc4a3" />
        <Lightformer position={[7, 2, 3]} scale={[1.2, 7, 1]} rotation-y={-Math.PI / 2} intensity={3} color="#bfe6fa" />
      </Environment>
      <PresentationControls global={false} cursor snap speed={0.8} polar={[-0.08, 0.16]} azimuth={[-0.35, 0.35]} rotation={[0.04, -0.3, 0]}>
        {points.map((point, index) => (
          <Slab
            key={point.year}
            point={point}
            x={(index - middle) * STEP}
            scale={scale}
            order={index}
            raised={point.year === selectedYear || point.year === hovered}
            onAnchor={(kind, object) => {
              anchors.current[index] = { ...(anchors.current[index] ?? { value: null, year: null }), [kind]: object }
            }}
            onHover={(over) => setHovered(over ? point.year : null)}
            still={still}
            onSelect={() => onSelect(point.year)}
          />
        ))}
      </PresentationControls>
      <ContactShadows position={[0, -0.24, 0]} opacity={0.32} scale={16} blur={2.4} far={3} color="#1f4a3c" frames={90} />
      <LabelTracker anchors={anchors} labels={labels} />
    </Canvas>
    <div ref={labels} className={styles.labels}>
      {points.map((point) => {
        const doubt = point.ifLikelyUnit !== null
        return (
          <div key={point.year}>
            <p className={styles.value} data-kind={point.missing ? 'missing' : doubt ? 'doubt' : 'plain'} aria-hidden>
              <span>
                {describe(point)}
                {doubt && <b>Unit in doubt</b>}
              </span>
            </p>
            <button
              type="button"
              className={styles.year}
              aria-pressed={point.year === selectedYear}
              aria-label={`${point.label}: ${describe(point)}${doubt ? ', unit in doubt' : ''}`}
              onClick={() => onSelect(point.year)}
              onFocus={() => setHovered(point.year)}
              onBlur={() => setHovered(null)}
            >
              <span>{shortYear(point.label)}</span>
            </button>
          </div>
        )
      })}
    </div>
    </div>
  )
}
