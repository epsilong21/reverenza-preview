'use strict'
// Corrige la duración declarada de un MP4 fragmentado de MediaRecorder (mvhd/tkhd/mdhd/mehd).
// Uso: node scripts/qa-v70-mp4fix.cjs file.mp4 <segundos> [--dry]
const fs = require('fs')
const [file, secArg, dry] = process.argv.slice(2)
const buf = fs.readFileSync(file)
const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'mvex', 'minf', 'stbl', 'edts'])
let movieTs = 0
const found = []

function walk(start, end, depth) {
  let o = start
  while (o + 8 <= end) {
    let size = buf.readUInt32BE(o)
    const type = buf.toString('latin1', o + 4, o + 8)
    let hdr = 8
    if (size === 1) { size = Number(buf.readBigUInt64BE(o + 8)); hdr = 16 }
    if (size === 0) size = end - o
    found.push({ type, o, size, depth, hdr })
    if (CONTAINERS.has(type)) walk(o + hdr, o + size, depth + 1)
    o += size
  }
}
walk(0, buf.length, 0)

function field(box, kind) {
  const p = box.o + box.hdr
  const v = buf[p]
  // [timescaleOffset|null, durationOffset, is64]
  if (kind === 'mvhd' || kind === 'mdhd') return v === 1 ? [p + 20, p + 24, true] : [p + 12, p + 16, false]
  if (kind === 'tkhd') return v === 1 ? [null, p + 28, true] : [null, p + 20, false]
  if (kind === 'mehd') return [null, p + 4, v === 1]
}

const sec = parseFloat(secArg)
const mdhdTs = []
for (const b of found) {
  if (!['mvhd', 'tkhd', 'mdhd', 'mehd'].includes(b.type)) continue
  const [tsO, dO, is64] = field(b, b.type)
  const ts = tsO !== null ? buf.readUInt32BE(tsO) : null
  if (b.type === 'mvhd') movieTs = ts
  if (b.type === 'mdhd') mdhdTs.push(ts)
  const cur = is64 ? Number(buf.readBigUInt64BE(dO)) : buf.readUInt32BE(dO)
  const scale = b.type === 'mdhd' ? ts : movieTs
  console.log(b.type, 'timescale', scale, 'duration', cur, '=', (cur / scale).toFixed(3) + 's')
  if (dry || !sec) continue
  const nd = Math.round(sec * scale)
  if (is64) buf.writeBigUInt64BE(BigInt(nd), dO)
  else buf.writeUInt32BE(nd, dO)
}
console.log('top-level:', found.filter((b) => b.depth === 0).map((b) => b.type).slice(0, 8).join(','), '…', found.filter((b) => b.type === 'moof').length, 'moof')
if (!dry && sec) { fs.writeFileSync(file, buf); console.log('patched →', sec, 's') }
