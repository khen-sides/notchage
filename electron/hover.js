const NOTCH_W = 340
const COLLAPSED_W = 96
const COLLAPSED_H = 26

function inRect(p, r) {
  return p.x >= r.x && p.x < r.x + r.width && p.y >= r.y && p.y < r.y + r.height
}

// The visible collapsed pill: centered in the (wider, transparent) window and flush with its top.
function collapsedRect(win) {
  return { x: win.x + (win.width - COLLAPSED_W) / 2, y: win.y, width: COLLAPSED_W, height: COLLAPSED_H }
}

// The open notch, from the window's top down to the height the page reports.
function openRect(win, height) {
  return { x: win.x, y: win.y, width: win.width, height: Math.min(height, win.height) }
}

// A click can open a shorter panel (Settings from the footer) and leave the pointer below the new bottom.
// It did not leave, so the area the notch had before it shrank still counts until the pointer moves out of it.
function heldOver(p, win, height, heldHeight) {
  return heldHeight > height && inRect(p, openRect(win, heldHeight)) && !inRect(p, openRect(win, height))
}

module.exports = { NOTCH_W, COLLAPSED_W, COLLAPSED_H, inRect, collapsedRect, openRect, heldOver }
