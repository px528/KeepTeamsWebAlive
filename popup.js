// Teams Keep Alive - Popup Script

document.addEventListener("DOMContentLoaded", function () {
  const toggleSwitch = document.getElementById("toggleSwitch");
  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");

  // Load current state
  chrome.storage.local.get(["keepAliveEnabled"], function (result) {
    const enabled =
      result.keepAliveEnabled !== undefined ? result.keepAliveEnabled : true;
    toggleSwitch.checked = enabled;
    updateUI(enabled);
  });

  // Handle toggle
  toggleSwitch.addEventListener("change", function () {
    const enabled = toggleSwitch.checked;
    chrome.storage.local.set({ keepAliveEnabled: enabled });
    updateUI(enabled);
  });

  function updateUI(enabled) {
    if (enabled) {
      statusDot.classList.add("active");
      statusText.textContent = "Active";
      statusText.style.color = "#2ed573";
    } else {
      statusDot.classList.remove("active");
      statusText.textContent = "Inactive";
      statusText.style.color = "#ff4757";
    }
  }
});