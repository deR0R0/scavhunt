// makes a hash of the browser + hardware. only the hash gets sent to the server.
// identical laptops can have the same hash, so by itself it does NOT prove it's the same person!

function getCanvas() {
    const canvas = document.createElement("canvas")
    canvas.width = 240
    canvas.height = 60
    const ctx = canvas.getContext("2d")
    if(!ctx) return null
    ctx.textBaseline = "top"
    ctx.font = "16px Arial"
    ctx.fillStyle = "#7B2CBF"
    ctx.fillRect(100, 5, 80, 30)
    ctx.fillStyle = "#4CC9F0"
    ctx.fillText("scavhunt 🩸 1234", 4, 12)
    ctx.strokeStyle = "rgba(255, 111, 181, 0.6)"
    ctx.arc(60, 30, 20, 0, Math.PI * 2)
    ctx.stroke()
    return canvas.toDataURL()
}

function getGPU() {
    const gl = document.createElement("canvas").getContext("webgl")
    if(!gl) return null
    const info = gl.getExtension("WEBGL_debug_renderer_info")
    const gpu = [
        gl.getParameter(info ? info.UNMASKED_VENDOR_WEBGL : gl.VENDOR),
        gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER),
        gl.getParameter(gl.MAX_TEXTURE_SIZE),
    ]
    gl.getExtension("WEBGL_lose_context")?.loseContext()
    return gpu
}

async function computeFingerprint(): Promise<string | null> {
    try {
        // sorted so rotating a phone doesn't change the hash
        const screenSize = [screen.width, screen.height].sort((a, b) => a - b)
        const parts = JSON.stringify([
            getCanvas(),
            getGPU(),
            screenSize,
            screen.colorDepth,
            navigator.hardwareConcurrency,
            (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
            navigator.maxTouchPoints,
            navigator.platform,
            navigator.languages,
            Intl.DateTimeFormat().resolvedOptions().timeZone,
        ])
        const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts))
        return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("")
    } catch {
        return null // never stop someone from playing because of this
    }
}

let cached: Promise<string | null> | undefined

export function getFingerprint() {
    cached ??= computeFingerprint()
    return cached
}
