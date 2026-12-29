// Redraw a picture at a sane size. Drawing it again also leaves the location and camera details behind.
export async function clip(file, max = 1280) {
  if (file.type && !/^image\//.test(file.type)) throw new Error('kind');
  const url = URL.createObjectURL(file); let img, w, h;
  try {
    try { img = new Image(); img.src = url; await img.decode(); w = img.naturalWidth; h = img.naturalHeight; }
    catch { if (!globalThis.createImageBitmap) throw new Error('open'); img = await createImageBitmap(file, { resizeWidth: max, resizeQuality: 'medium' }); w = img.width; h = img.height; } // huge pictures on small phones
    if (!w || !h) throw new Error('open');
    // Busy pictures can still come out too heavy. Go smaller until it fits.
    for (const [size, q] of [[max, .8], [1000, .7], [720, .6]]) {
      const k = Math.min(1, size / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', q)); if (blob && blob.size < 1.4e6) return blob;
    }
    throw new Error('open');
  } finally { URL.revokeObjectURL(url); }
}
