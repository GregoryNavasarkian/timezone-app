// Renders build/icon.svg to PNG, ICO and ICNS using Electron's offscreen renderer.
// Run with: npm run icons  (edit build/icon.svg first)
const { app, BrowserWindow } = require('electron')
const fs = require('fs')
const os = require('os')
const path = require('path')

app.commandLine.appendSwitch('force-device-scale-factor', '1')
app.disableHardwareAcceleration()

const projectDir = path.resolve(process.argv[process.argv.length - 1])
const svg = fs.readFileSync(path.join(projectDir, 'build', 'icon.svg'), 'utf8')

let win = null
async function render(size, svg) {
  win ??= new BrowserWindow({
    width: size,
    height: size,
    show: false,
    frame: false,
    transparent: true,
    useContentSize: true,
    webPreferences: { offscreen: true }
  })
  const html = `<!doctype html><html><head><style>
    html,body{margin:0;padding:0;background:transparent;overflow:hidden}
    svg{display:block;width:${size}px;height:${size}px}
  </style></head><body>${svg}</body></html>`
  const tmp = path.join(os.tmpdir(), `timezone-app-icon-${svg.length}.html`)
  fs.writeFileSync(tmp, html)
  await win.loadFile(tmp)
  await new Promise((r) => setTimeout(r, 300))
  let image = await win.webContents.capturePage({ x: 0, y: 0, width: size, height: size })
  const actual = image.getSize()
  if (actual.width !== size) image = image.resize({ width: size, height: size, quality: 'best' })
  return image
}

function ico(pngs) {
  // ICO with embedded PNG images (supported since Windows Vista).
  const header = Buffer.alloc(6 + 16 * pngs.length)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  let offset = header.length
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + i * 16
    header.writeUInt8(size >= 256 ? 0 : size, e)
    header.writeUInt8(size >= 256 ? 0 : size, e + 1)
    header.writeUInt8(0, e + 2)
    header.writeUInt8(0, e + 3)
    header.writeUInt16LE(1, e + 4)
    header.writeUInt16LE(32, e + 6)
    header.writeUInt32LE(data.length, e + 8)
    header.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...pngs.map((p) => p.data)])
}

function icns(entries) {
  const chunks = entries.map(({ type, data }) => {
    const head = Buffer.alloc(8)
    head.write(type, 0, 'ascii')
    head.writeUInt32BE(data.length + 8, 4)
    return Buffer.concat([head, data])
  })
  const body = Buffer.concat(chunks)
  const head = Buffer.alloc(8)
  head.write('icns', 0, 'ascii')
  head.writeUInt32BE(body.length + 8, 4)
  return Buffer.concat([head, body])
}

app.whenReady().then(async () => {
  try {
    const sizes = [16, 24, 32, 48, 64, 128, 256, 512, 1024]
    const scale = (img, s) =>
      s === 1024 ? img : img.resize({ width: s, height: s, quality: 'best' })
    const master = await render(1024, svg)
    // Windows icons fill nearly the whole square, so crop the macOS-grid margin for the .ico.
    const winMaster = await render(
      1024,
      svg.replace('viewBox="0 0 1024 1024"', 'viewBox="84 84 856 856"')
    )
    const png = {}
    const winPng = {}
    for (const s of sizes) {
      png[s] = scale(master, s).toPNG()
      winPng[s] = scale(winMaster, s).toPNG()
    }

    const out = (p, data) => {
      fs.writeFileSync(path.join(projectDir, p), data)
      console.log(`${p}  ${data.length} bytes`)
    }
    out('build/icon.png', png[1024])
    out('resources/icon.png', png[512])
    out(
      'build/icon.ico',
      ico([16, 24, 32, 48, 64, 128, 256].map((s) => ({ size: s, data: winPng[s] })))
    )
    out(
      'build/icon.icns',
      icns([
        { type: 'icp4', data: png[16] },
        { type: 'icp5', data: png[32] },
        { type: 'icp6', data: png[64] },
        { type: 'ic07', data: png[128] },
        { type: 'ic08', data: png[256] },
        { type: 'ic09', data: png[512] },
        { type: 'ic10', data: png[1024] },
        { type: 'ic11', data: png[32] },
        { type: 'ic12', data: png[64] },
        { type: 'ic13', data: png[256] },
        { type: 'ic14', data: png[512] }
      ])
    )
  } catch (e) {
    console.error(e)
    process.exitCode = 1
  }
  app.quit()
})
