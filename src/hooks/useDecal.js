import { useMemo, useEffect, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

import { getStickerAssetById } from '../assets/catalog'

const FALLBACK_TEXTURE_DATA_URL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="2" height="2" />'

// ─── Image Decal Hook ────────────────────────────────────────────────────────

export function useDecalTexture(stickerAssetId, overrideUrl) {
  const textureUrl = useMemo(() => {
    if (overrideUrl) return overrideUrl
    const asset = getStickerAssetById(stickerAssetId)
    return asset?.textureUrl ?? FALLBACK_TEXTURE_DATA_URL
  }, [overrideUrl, stickerAssetId])

  return useTexture(textureUrl)
}

// ─── Text Decal Hook ─────────────────────────────────────────────────────────

const CANVAS_WIDTH = 512
const CANVAS_HEIGHT = 128

/**
 * Converts a text string into a THREE.CanvasTexture.
 * Re-creates the texture whenever `text` changes.
 */
export function useTextDecalTexture(text) {
  const textureRef = useRef(null)

  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = CANVAS_WIDTH
    canvas.height = CANVAS_HEIGHT

    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    const safeText = (text ?? '').trim() || ' '
    const fontSize = Math.min(110, Math.floor(CANVAS_WIDTH / (safeText.length * 0.6 + 1)))
    // Match the elegant serif font from the reference image
    const fontFamily = '"Times New Roman", Times, serif'

    ctx.font = `bold ${fontSize}px ${fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Borderless engraved text: solid dark fill on transparent background
    ctx.shadowBlur = 0
    ctx.fillStyle = '#000000'
    
    // Draw text along a curve (smile arc) to naturally fit the bowl's conical surface
    const x = CANVAS_WIDTH / 2
    const y = CANVAS_HEIGHT / 2 + fontSize * 0.05
    const radius = 600 // Curve radius
    
    // Calculate total width and letter spacing
    const letterSpacing = fontSize * 0.08
    let sumWidth = 0
    for (let i = 0; i < safeText.length; i++) {
      sumWidth += ctx.measureText(safeText[i]).width
    }
    sumWidth += (safeText.length > 0 ? safeText.length - 1 : 0) * letterSpacing
    
    const totalAngle = sumWidth / radius
    
    ctx.save()
    ctx.translate(x, y - radius)
    // Start at positive angle (LEFT side)
    ctx.rotate(totalAngle / 2)
    
    for (let i = 0; i < safeText.length; i++) {
      const char = safeText[i]
      const charWidth = ctx.measureText(char).width
      
      // Rotate negatively to move towards the RIGHT
      const halfCharAngle = (charWidth / 2) / radius
      ctx.rotate(-halfCharAngle)
      
      ctx.save()
      ctx.translate(0, radius)
      ctx.fillText(char, 0, 0)
      ctx.restore()
      
      const nextSpacingAngle = (charWidth / 2 + (i < safeText.length - 1 ? letterSpacing : 0)) / radius
      ctx.rotate(-nextSpacingAngle)
    }
    ctx.restore()

    const tex = new THREE.CanvasTexture(canvas)
    tex.needsUpdate = true

    // Dispose previous texture to avoid GPU leak
    if (textureRef.current) textureRef.current.dispose()
    textureRef.current = tex

    return tex
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      textureRef.current?.dispose()
    }
  }, [])

  return texture
}
