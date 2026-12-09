const serviceIds = {
  express: "express",
  mongoose: "mongoose",
  mongodbAtlas: "atlas"
};

const dashboard = {
  overallCard: document.querySelector(".overall-card"),
  overallIcon: document.querySelector("#overall-icon"),
  overallTitle: document.querySelector("#overall-title"),
  overallDescription: document.querySelector("#overall-description"),
  overallCode: document.querySelector("#overall-code"),
  lastChecked: document.querySelector("#last-checked"),
  toast: document.querySelector("#toast"),
  notificationButton: document.querySelector("#notifications-button")
};

let previousHealth = null;
let toastTimer;

function showToast(message, isError) {
  dashboard.toast.textContent = message;
  dashboard.toast.classList.toggle("is-error", isError);
  dashboard.toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    dashboard.toast.classList.remove("is-visible");
  }, 4000);
}

function updateService(serviceKey, service) {
  const id = serviceIds[serviceKey];
  const card = document.querySelector(`#card-${id}`);
  const badge = document.querySelector(`#status-${id}`);
  const code = document.querySelector(`#code-${id}`);
  const isConnected = service.status === "connected";

  card.classList.toggle("is-up", isConnected);
  card.classList.toggle("is-down", !isConnected);
  badge.classList.toggle("status-up", isConnected);
  badge.classList.toggle("status-down", !isConnected);
  badge.textContent = isConnected ? "Connected" : "Disconnected";
  code.textContent = service.httpStatus;
}

function updateDashboard(health) {
  Object.keys(serviceIds).forEach((key) => {
    updateService(key, health.services[key]);
  });

  const isHealthy = health.status === "ok";
  dashboard.overallCard.classList.toggle("is-down", !isHealthy);
  dashboard.overallIcon.textContent = isHealthy ? "✓" : "!";
  dashboard.overallTitle.textContent = isHealthy ? "All systems operational" : "Connection issue detected";
  dashboard.overallDescription.textContent = isHealthy
    ? "Express and MongoDB Atlas are responding normally."
    : "The web server is running, but MongoDB Atlas is not connected.";
  dashboard.overallCode.textContent = health.httpStatus;
  dashboard.lastChecked.textContent = `Last checked: ${new Date(health.checkedAt).toLocaleTimeString()}`;

  if (previousHealth !== null && previousHealth !== health.status) {
    const message = isHealthy
      ? "MongoDB Atlas is connected again."
      : "MongoDB Atlas connection was lost.";
    showToast(message, !isHealthy);

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Middleware Monitor", { body: message });
    }
  }

  previousHealth = health.status;
}

async function checkHealth() {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const health = await response.json();
    updateDashboard(health);
  } catch (error) {
    dashboard.overallCard.classList.add("is-down");
    dashboard.overallIcon.textContent = "!";
    dashboard.overallTitle.textContent = "Health check unavailable";
    dashboard.overallDescription.textContent = "Could not reach the Express health endpoint.";
    dashboard.overallCode.textContent = "—";
    dashboard.lastChecked.textContent = `Last checked: ${new Date().toLocaleTimeString()}`;
    showToast("Unable to reach the health endpoint.", true);
    console.error("Health check failed:", error);
  }
}

dashboard.notificationButton.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    showToast("This browser does not support desktop notifications.", true);
    return;
  }

  const permission = await Notification.requestPermission();
  if (permission === "granted") {
    dashboard.notificationButton.textContent = "Notifications enabled";
    showToast("You will be notified when the connection status changes.", false);
  } else {
    showToast("Notification permission was not granted.", true);
  }
});

checkHealth();
window.setInterval(checkHealth, 5000);
