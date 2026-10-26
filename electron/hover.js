const NOTCH_W = 300
const COLLAPSED_W = 96
const COLLAPSED_H = 26

function inRect(p, r) {
  return p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height
}

// The visible collapsed pill: centered in the (wider, transparent) window and flush with its top.
function collapsedRect(win) {
  return { x: win.x + (win.width - COLLAPSED_W) / 2, y: win.y, width: COLLAPSED_W, height: COLLAPSED_H }
}

module.exports = { NOTCH_W, COLLAPSED_W, COLLAPSED_H, inRect, collapsedRect }
