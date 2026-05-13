export function Lights({ theme }) {
  const isDark = theme === 'dark'
  const ambientIntensity = isDark ? 0.45 : 0.8
  const hemiIntensity = isDark ? 0.25 : 0.55
  const keyIntensity = isDark ? 1.35 : 1.1
  const fillIntensity = isDark ? 0.55 : 0.4

  return (
    <>
      <ambientLight intensity={ambientIntensity} />
      <hemisphereLight intensity={hemiIntensity} />
      <directionalLight
        castShadow
        intensity={keyIntensity}
        position={[3.5, 5, 2.5]}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight intensity={fillIntensity} position={[-3, 2.5, -2]} />
    </>
  )
}
