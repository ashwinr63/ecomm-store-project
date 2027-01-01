import "../css/main.css";
import { mountChrome, toast } from "./chrome.js";

mountChrome();

document.querySelector("[data-contact-form]")?.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  form.reset();
  toast("Message saved locally for this demo");
  const note = document.querySelector("[data-contact-note]");
  if (note) {
    note.hidden = false;
    note.textContent = "Thanks. This demo does not send email, but the form is working.";
  }
});
