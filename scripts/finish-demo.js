// After the Playwright recording: make an MP4 next to the WebM so every browser can play it.
const fs = require('fs')
const { spawnSync } = require('child_process')

const input = 'public/demo.webm'
if (!fs.existsSync(input)) {
  console.error(`${input} is missing: run the recording first (npm run demo).`)
  process.exit(1)
}

const result = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-movflags', '+faststart', 'public/demo.mp4'], { stdio: 'inherit' })
if (result.error || result.status !== 0) console.warn('ffmpeg is not available or failed: keeping public/demo.webm only.')
else console.log('wrote public/demo.mp4')

// A poster frame (the notch open, about 7 s in) so the video does not show a black box before it plays.
const poster = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '7', '-i', input, '-frames:v', '1', 'public/demo-poster.png'], { stdio: 'inherit' })
if (poster.error || poster.status !== 0) console.warn('could not make public/demo-poster.png')
else console.log('wrote public/demo-poster.png')
