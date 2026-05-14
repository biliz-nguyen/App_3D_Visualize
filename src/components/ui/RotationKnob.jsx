import { useRef, useCallback } from 'react'

const SIZE = 72
const RADIUS = 28
const CENTER = SIZE / 2
const STROKE_WIDTH = 4

/**
 * RotationKnob — SVG-based circular drag knob.
 *
 * Props:
 *   value      — current angle in degrees (0–360)
 *   onChange   — (degrees: number) => void
 *   disabled   — boolean
 */
export function RotationKnob({ value = 0, onChange, disabled = false }) {
  const svgRef = useRef(null)
  const dragRef = useRef(null) // { startAngle, startValue, pointerId }

  // Convert degrees to the needle end-point on the circle
  const toXY = (deg) => {
    const rad = ((deg - 90) * Math.PI) / 180
    return {
      x: CENTER + RADIUS * 0.65 * Math.cos(rad),
      y: CENTER + RADIUS * 0.65 * Math.sin(rad),
    }
  }

  // Arc path for the "filled" portion from 0 → value
  const arcPath = useCallback((deg) => {
    if (deg <= 0) return ''
    const clampedDeg = Math.min(deg, 359.99)
    const startRad = ((-90) * Math.PI) / 180
    const endRad = ((clampedDeg - 90) * Math.PI) / 180
    const x1 = CENTER + RADIUS * Math.cos(startRad)
    const y1 = CENTER + RADIUS * Math.sin(startRad)
    const x2 = CENTER + RADIUS * Math.cos(endRad)
    const y2 = CENTER + RADIUS * Math.sin(endRad)
    const largeArc = clampedDeg > 180 ? 1 : 0
    return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${x2} ${y2}`
  }, [])

  const getAngleFromEvent = useCallback((e) => {
    const svg = svgRef.current
    if (!svg) return 0
    const rect = svg.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    const dx = e.clientX - cx
    const dy = e.clientY - cy
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90
    if (angle < 0) angle += 360
    return angle
  }, [])

  const onPointerDown = useCallback((e) => {
    if (disabled) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const startAngle = getAngleFromEvent(e)
    dragRef.current = { startAngle, startValue: value, pointerId: e.pointerId }
  }, [disabled, getAngleFromEvent, value])

  const onPointerMove = useCallback((e) => {
    if (!dragRef.current) return
    const currentAngle = getAngleFromEvent(e)
    let delta = currentAngle - dragRef.current.startAngle
    // Wrap delta to [-180, 180] to handle crossing 0/360
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    let next = (dragRef.current.startValue + delta + 360) % 360
    onChange?.(Math.round(next))
  }, [getAngleFromEvent, onChange])

  const onPointerUp = useCallback(() => {
    dragRef.current = null
  }, [])

  const needle = toXY(value)
  const displayDeg = Math.round(value) % 360

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, userSelect: 'none' }}>
      <svg
        ref={svgRef}
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{
          cursor: disabled ? 'not-allowed' : 'grab',
          opacity: disabled ? 0.4 : 1,
          touchAction: 'none',
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label={`Rotation knob: ${displayDeg}°`}
        role="slider"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={displayDeg}
        aria-disabled={disabled}
      >
        {/* Track circle */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={STROKE_WIDTH}
        />

        {/* Filled arc */}
        <path
          d={arcPath(value)}
          fill="none"
          stroke="#a78bfa"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
        />

        {/* Inner background */}
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS - STROKE_WIDTH - 2}
          fill="rgba(9,9,11,0.8)"
        />

        {/* Needle */}
        <line
          x1={CENTER}
          y1={CENTER}
          x2={needle.x}
          y2={needle.y}
          stroke="#c4b5fd"
          strokeWidth={2}
          strokeLinecap="round"
        />

        {/* Center dot */}
        <circle cx={CENTER} cy={CENTER} r={2.5} fill="#a78bfa" />
      </svg>

      <span style={{ fontSize: 10, color: '#a1a1aa', letterSpacing: '0.05em' }}>
        {displayDeg}°
      </span>
    </div>
  )
}
