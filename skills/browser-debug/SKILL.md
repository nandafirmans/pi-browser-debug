---
name: browser-debug
description: Browser automation via Chrome DevTools Protocol. Use when navigating, inspecting, or interacting with web pages in a real browser.
---

# Browser Debug

## Connecting to the Browser

Before using any browser tools, connect with `browser_connect`.

### Running inside Docker (default)

When running inside a Docker container, Chrome runs on the **host**, not inside the container. You must pass the `host` parameter pointing to the host machine via the Docker gateway:

```
browser_connect host=192.168.65.2 port=9222
```

Resolve the IP dynamically:
```bash
getent hosts host.docker.internal | awk '{print $1}'
```

**Never use `localhost` or omit `host` when inside Docker.** Always resolve `host.docker.internal` first and pass it as the `host` parameter.
