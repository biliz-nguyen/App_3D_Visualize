const fs = require('fs')
const path = require('path')

const outPath = path.join(
  process.cwd(),
  'src',
  'assets',
  'models',
  'placeholder-bowl.glb',
)

const segments = 32
const radiusTop = 0.7
const radiusBottom = 0.9
const height = 0.35

const sideVertexCount = (segments + 1) * 2
const capRingVertexCount = segments + 1
const capCenterVertexCount = 1
const vertexCount =
  sideVertexCount + capRingVertexCount + capCenterVertexCount
const positions = new Float32Array(vertexCount * 3)
const normals = new Float32Array(vertexCount * 3)
const uvs = new Float32Array(vertexCount * 2)

let minX = Infinity
let minY = Infinity
let minZ = Infinity
let maxX = -Infinity
let maxY = -Infinity
let maxZ = -Infinity

for (let i = 0; i <= segments; i++) {
  const u = i / segments
  const a = u * Math.PI * 2
  const ca = Math.cos(a)
  const sa = Math.sin(a)

  const topIndex = i * 2
  const bottomIndex = i * 2 + 1

  const topX = ca * radiusTop
  const topY = height / 2
  const topZ = sa * radiusTop

  const bottomX = ca * radiusBottom
  const bottomY = -height / 2
  const bottomZ = sa * radiusBottom

  positions.set([topX, topY, topZ], topIndex * 3)
  positions.set([bottomX, bottomY, bottomZ], bottomIndex * 3)

  normals.set([ca, 0, sa], topIndex * 3)
  normals.set([ca, 0, sa], bottomIndex * 3)

  uvs.set([u, 1], topIndex * 2)
  uvs.set([u, 0], bottomIndex * 2)

  for (const [x, y, z] of [
    [topX, topY, topZ],
    [bottomX, bottomY, bottomZ],
  ]) {
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    minZ = Math.min(minZ, z)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
    maxZ = Math.max(maxZ, z)
  }
}

const capStartIndex = sideVertexCount
for (let i = 0; i <= segments; i++) {
  const u = i / segments
  const a = u * Math.PI * 2
  const ca = Math.cos(a)
  const sa = Math.sin(a)

  const x = ca * radiusBottom
  const y = -height / 2
  const z = sa * radiusBottom

  const vi = capStartIndex + i
  positions.set([x, y, z], vi * 3)
  normals.set([0, -1, 0], vi * 3)
  uvs.set([x / (radiusBottom * 2) + 0.5, z / (radiusBottom * 2) + 0.5], vi * 2)

  minX = Math.min(minX, x)
  minY = Math.min(minY, y)
  minZ = Math.min(minZ, z)
  maxX = Math.max(maxX, x)
  maxY = Math.max(maxY, y)
  maxZ = Math.max(maxZ, z)
}

const capCenterIndex = capStartIndex + capRingVertexCount
positions.set([0, -height / 2, 0], capCenterIndex * 3)
normals.set([0, -1, 0], capCenterIndex * 3)
uvs.set([0.5, 0.5], capCenterIndex * 2)
minY = Math.min(minY, -height / 2)
maxY = Math.max(maxY, -height / 2)

const indexCount = segments * 6 + segments * 3
const indices = new Uint16Array(indexCount)
let w = 0
for (let i = 0; i < segments; i++) {
  const t0 = i * 2
  const b0 = i * 2 + 1
  const t1 = (i + 1) * 2
  const b1 = (i + 1) * 2 + 1

  indices[w++] = t0
  indices[w++] = b0
  indices[w++] = t1

  indices[w++] = b0
  indices[w++] = b1
  indices[w++] = t1
}

for (let i = 0; i < segments; i++) {
  const r0 = capStartIndex + i
  const r1 = capStartIndex + i + 1

  indices[w++] = capCenterIndex
  indices[w++] = r1
  indices[w++] = r0
}

function toBuffer(typedArray) {
  return Buffer.from(
    new Uint8Array(
      typedArray.buffer,
      typedArray.byteOffset,
      typedArray.byteLength,
    ),
  )
}

const posBuf = toBuffer(positions)
const norBuf = toBuffer(normals)
const uvBuf = toBuffer(uvs)
const idxBuf = toBuffer(indices)

let byteOffset = 0
function view(buf, target) {
  const viewInfo = {
    buffer: 0,
    byteOffset,
    byteLength: buf.byteLength,
  }
  if (target) viewInfo.target = target
  byteOffset += buf.byteLength
  const pad = (4 - (byteOffset % 4)) % 4
  byteOffset += pad
  return { viewInfo, pad }
}

const views = []
const binParts = []

for (const { buf, target } of [
  { buf: posBuf, target: 34962 },
  { buf: norBuf, target: 34962 },
  { buf: uvBuf, target: 34962 },
  { buf: idxBuf, target: 34963 },
]) {
  const { viewInfo, pad } = view(buf, target)
  views.push(viewInfo)
  binParts.push(buf)
  if (pad) binParts.push(Buffer.alloc(pad))
}

const binChunk = Buffer.concat(binParts)

const gltf = {
  asset: { version: '2.0', generator: 'placeholder-bowl-generator' },
  scene: 0,
  scenes: [{ nodes: [0] }],
  nodes: [{ name: 'Bowl', mesh: 0 }],
  materials: [
    {
      name: 'BowlMaterial',
      pbrMetallicRoughness: {
        baseColorFactor: [1, 1, 1, 1],
        metallicFactor: 0.1,
        roughnessFactor: 0.35,
      },
    },
  ],
  meshes: [
    {
      name: 'BowlMesh',
      primitives: [
        {
          attributes: {
            POSITION: 0,
            NORMAL: 1,
            TEXCOORD_0: 2,
          },
          indices: 3,
          material: 0,
        },
      ],
    },
  ],
  buffers: [{ byteLength: binChunk.byteLength }],
  bufferViews: views,
  accessors: [
    {
      bufferView: 0,
      componentType: 5126,
      count: vertexCount,
      type: 'VEC3',
      min: [minX, minY, minZ],
      max: [maxX, maxY, maxZ],
    },
    {
      bufferView: 1,
      componentType: 5126,
      count: vertexCount,
      type: 'VEC3',
    },
    {
      bufferView: 2,
      componentType: 5126,
      count: vertexCount,
      type: 'VEC2',
    },
    {
      bufferView: 3,
      componentType: 5123,
      count: indexCount,
      type: 'SCALAR',
    },
  ],
}

let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8')
const jsonPad = (4 - (jsonBuf.byteLength % 4)) % 4
if (jsonPad) jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)])

function chunkHeader(length, type) {
  const header = Buffer.alloc(8)
  header.writeUInt32LE(length, 0)
  header.writeUInt32LE(type, 4)
  return header
}

const JSON_CHUNK_TYPE = 0x4e4f534a // 'JSON'
const BIN_CHUNK_TYPE = 0x004e4942 // 'BIN\0'

const glbHeader = Buffer.alloc(12)
const totalLength = 12 + 8 + jsonBuf.byteLength + 8 + binChunk.byteLength

glbHeader.writeUInt32LE(0x46546c67, 0) // 'glTF'
glbHeader.writeUInt32LE(2, 4)
glbHeader.writeUInt32LE(totalLength, 8)

const glb = Buffer.concat([
  glbHeader,
  chunkHeader(jsonBuf.byteLength, JSON_CHUNK_TYPE),
  jsonBuf,
  chunkHeader(binChunk.byteLength, BIN_CHUNK_TYPE),
  binChunk,
])

fs.mkdirSync(path.dirname(outPath), { recursive: true })
fs.writeFileSync(outPath, glb)

console.log('Wrote', path.relative(process.cwd(), outPath), glb.byteLength, 'bytes')
