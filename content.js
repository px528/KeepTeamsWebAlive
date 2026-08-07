// Teams Keep Alive - Content Script
// Simulates user activity to prevent Teams from marking status as "away"

(function () {
  "use strict";

  const CONFIG = {
    MOUSE_MOVE_INTERVAL: 30000, // Simulate mouse move every 30 seconds
    RANDOM_OFFSET_MAX: 100, // Max random pixel offset for mouse position
    LOG_PREFIX: "[TeamsKeepAlive]",
  };

  let isEnabled = true;
  let mouseMoveTimer = null;
  let lastX = 300;
  let lastY = 300;

  // ============================================================
  // 1. Simulate Mouse Movement
  // ============================================================
  function simulateMouseMove() {
    if (!isEnabled) return;

    // Generate random but realistic mouse coordinates
    const offsetX = (Math.random() - 0.5) * CONFIG.RANDOM_OFFSET_MAX;
    const offsetY = (Math.random() - 0.5) * CONFIG.RANDOM_OFFSET_MAX;

    lastX = Math.max(10, Math.min(window.innerWidth - 10, lastX + offsetX));
    lastY = Math.max(10, Math.min(window.innerHeight - 10, lastY + offsetY));

    const event = new MouseEvent("mousemove", {
      bubbles: true,
      cancelable: true,
      clientX: lastX,
      clientY: lastY,
      screenX: lastX + window.screenX,
      screenY: lastY + window.screenY,
      view: window,
    });

    document.dispatchEvent(event);

    // Also dispatch on body and documentElement for thorough coverage
    if (document.body) {
      document.body.dispatchEvent(event);
    }

    // Occasionally simulate a keydown/keyup (shift key - harmless)
    if (Math.random() < 0.2) {
      simulateKeyPress();
    }

    console.debug(
      CONFIG.LOG_PREFIX,
      `Mouse move simulated at (${Math.round(lastX)}, ${Math.round(lastY)})`
    );
  }

  // ============================================================
  // 2. Simulate Key Press (Shift key - no visible effect)
  // ============================================================
  function simulateKeyPress() {
    const keydownEvent = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "Shift",
      code: "ShiftLeft",
      keyCode: 16,
      which: 16,
      shiftKey: true,
      view: window,
    });

    const keyupEvent = new KeyboardEvent("keyup", {
      bubbles: true,
      cancelable: true,
      key: "Shift",
      code: "ShiftLeft",
      keyCode: 16,
      which: 16,
      shiftKey: false,
      view: window,
    });

    document.dispatchEvent(keydownEvent);
    setTimeout(() => document.dispatchEvent(keyupEvent), 50);
  }

  // ============================================================
  // 3. Override Page Visibility API
  // ============================================================
  function overrideVisibilityAPI() {
    // Override document.hidden
    Object.defineProperty(document, "hidden", {
      configurable: true,
      get: function () {
        return false;
      },
    });

    // Override document.visibilityState
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      get: function () {
        return "visible";
      },
    });

    // Prevent visibilitychange events from firing
    document.addEventListener(
      "visibilitychange",
      function (e) {
        if (isEnabled) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      },
      true
    );

    // Also prevent blur events on window
    window.addEventListener(
      "blur",
      function (e) {
        if (isEnabled) {
          e.stopImmediatePropagation();
        }
      },
      true
    );

    console.info(CONFIG.LOG_PREFIX, "Visibility API overridden");
  }

  // ============================================================
  // 4. Override Idle Detection API (if available)
  // ============================================================
  function overrideIdleDetection() {
    if ("IdleDetector" in window) {
      const OriginalIdleDetector = window.IdleDetector;

      window.IdleDetector = class FakeIdleDetector extends EventTarget {
        constructor() {
          super();
          this.userState = "active";
          this.screenState = "unlocked";
        }

        static async requestPermission() {
          return "granted";
        }

        async start(options) {
          // Never report idle - just stay active
          console.debug(CONFIG.LOG_PREFIX, "IdleDetector.start intercepted");
          return Promise.resolve();
        }
      };

      console.info(CONFIG.LOG_PREFIX, "Idle Detection API overridden");
    }
  }

  // ============================================================
  // 5. Timer Management
  // ============================================================
  function startKeepAlive() {
    if (mouseMoveTimer) {
      clearInterval(mouseMoveTimer);
    }

    // Initial position
    lastX = window.innerWidth / 2;
    lastY = window.innerHeight / 2;

    // Start periodic mouse simulation
    mouseMoveTimer = setInterval(
      simulateMouseMove,
      CONFIG.MOUSE_MOVE_INTERVAL
    );

    // Simulate immediately once
    simulateMouseMove();

    console.info(
      CONFIG.LOG_PREFIX,
      `Keep-alive started (interval: ${CONFIG.MOUSE_MOVE_INTERVAL / 1000}s)`
    );
  }

  function stopKeepAlive() {
    if (mouseMoveTimer) {
      clearInterval(mouseMoveTimer);
      mouseMoveTimer = null;
    }
    console.info(CONFIG.LOG_PREFIX, "Keep-alive stopped");
  }

  // ============================================================
  // 6. Storage Sync & Message Handling
  // ============================================================
  function loadSettings() {
    if (chrome && chrome.storage) {
      chrome.storage.local.get(["keepAliveEnabled"], function (result) {
        // Default to enabled if not set
        isEnabled =
          result.keepAliveEnabled !== undefined
            ? result.keepAliveEnabled
            : true;

        if (isEnabled) {
          startKeepAlive();
        } else {
          stopKeepAlive();
        }
      });
    } else {
      // Fallback - always enabled
      isEnabled = true;
      startKeepAlive();
    }
  }

  // Listen for changes from popup
  if (chrome && chrome.storage) {
    chrome.storage.onChanged.addListener(function (changes, namespace) {
      if (namespace === "local" && changes.keepAliveEnabled) {
        isEnabled = changes.keepAliveEnabled.newValue;
        if (isEnabled) {
          startKeepAlive();
        } else {
          stopKeepAlive();
        }
      }
    });
  }

  // ============================================================
  // 7. Initialize
  // ============================================================
  function init() {
    console.info(CONFIG.LOG_PREFIX, "Initializing on", window.location.href);

    // Override APIs first (before any Teams code reads them)
    overrideVisibilityAPI();
    overrideIdleDetection();

    // Load settings and start
    loadSettings();
  }

  // Run initialization
  init();
})();