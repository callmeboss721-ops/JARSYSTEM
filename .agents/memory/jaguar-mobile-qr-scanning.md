---
name: Mobile staff QR scanning
description: Keep the staff QR scanner responsive to camera permissions on mobile browsers.
---

Start `getUserMedia` directly in response to the staff member's tap rather than only from a later React effect. Keep the video element mounted before the tap, surface permission/startup state and actionable errors, and stop tracks on close, scan completion, logout, and unmount.

**Why:** Mobile browsers and embedded contexts can fail to present or complete camera permission requests when scanning is deferred to an effect; a simulated camera/QR browser test confirmed the direct-gesture flow and unchanged QR-token lookup.

**How to apply:** When changing staff camera capture, preserve QR payload and API handling; test camera startup, decode-to-member lookup, and track cleanup with fake media, then have staff verify site camera permission on a physical device.
