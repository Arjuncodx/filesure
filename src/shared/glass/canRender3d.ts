/** True when the device can comfortably draw the glass scene. Phones and weak devices get the 2D version. */
export function canRender3d(): boolean {
  if (window.matchMedia('(max-width: 899px)').matches) return false
  if ((navigator.hardwareConcurrency || 8) <= 2) return false
  try {
    return document.createElement('canvas').getContext('webgl2') !== null
  } catch {
    return false
  }
}
