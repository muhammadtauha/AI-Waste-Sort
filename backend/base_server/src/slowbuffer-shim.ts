// Compatibility shim: Node.js >= 23 removed `buffer.SlowBuffer`, which the
// legacy `buffer-equal-constant-time` package (via jwa/jsonwebtoken) still
// references at module load time. Aliasing it to Buffer prevents the crash.
import buffer from 'node:buffer'

const buf = buffer as unknown as { SlowBuffer?: unknown }
if (!buf.SlowBuffer) {
    buf.SlowBuffer = buffer.Buffer
}
