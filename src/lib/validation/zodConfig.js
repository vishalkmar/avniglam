import { z } from "zod";

/**
 * Zod normally probes for `new Function` to speed up object parsing. The site's Content-Security-Policy
 * forbids eval, so the probe only produces CSP violation reports. Jitless mode skips it.
 */
z.config({ jitless: true });
