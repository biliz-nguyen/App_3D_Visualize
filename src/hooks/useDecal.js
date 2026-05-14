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
    const fontSize = Math.min(96, Math.floor(CANVAS_WIDTH / (safeText.length * 0.7 + 1)))
    const fontFamily = '"Segoe UI", Arial, sans-serif'

    ctx.font = `900 ${fontSize}px ${fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // Outer glow / shadow for contrast on any background
    ctx.shadowColor = 'rgba(0,0,0,0.9)'
    ctx.shadowBlur = 8

    // Stroke for border
    ctx.strokeStyle = 'rgba(0,0,0,0.85)'
    ctx.lineWidth = fontSize * 0.12
    ctx.lineJoin = 'round'
    ctx.strokeText(safeText, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)

    // Fill — white so it's visible on any bowl colour
    ctx.shadowBlur = 0
    ctx.fillStyle = '#ffffff'
    ctx.fillText(safeText, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)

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
