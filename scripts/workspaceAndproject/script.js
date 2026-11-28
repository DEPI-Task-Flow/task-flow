const notificationButton = document.getElementById("notificationButton");
const notificationDot = document.getElementById("notificationDot");

notificationButton.addEventListener("click", () => {
  notificationDot.hidden = true;
  notificationButton.setAttribute(
    "aria-label",
    "Notifications, no unread updates"
  );
});