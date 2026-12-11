document.querySelectorAll("[data-accordion-button]").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    document.querySelectorAll("[data-accordion-button]").forEach((otherButton) => {
      const otherPanel = document.getElementById(
        otherButton.getAttribute("aria-controls"),
      );
      otherButton.setAttribute("aria-expanded", "false");
      otherButton.querySelector('span[aria-hidden="true"]').textContent = "+";
      if (otherPanel) otherPanel.hidden = true;
    });

    if (!isExpanded && panel) {
      button.setAttribute("aria-expanded", "true");
      button.querySelector('span[aria-hidden="true"]').textContent = "−";
      panel.hidden = false;
    }
  });
});

const applyModal = document.getElementById("apply-modal");
const applyForm = document.getElementById("apply-form");
const applyStatus = document.getElementById("apply-form-status");
const usiField = document.getElementById("usi-field");
const usiInput = document.getElementById("usi");
const applyTooltipButton = document.querySelector("[data-apply-tooltip-button]");
const applyTooltip = document.getElementById("citizenship-tooltip");

document.querySelectorAll("[data-open-apply]").forEach((button) => button.addEventListener("click", () => {
  applyModal.showModal();
  applyModal.querySelector('input[name="citizenship"]')?.focus();
}));

document.querySelectorAll("[data-close-apply]").forEach((button) => {
  button.addEventListener("click", () => applyModal.close());
});

applyModal?.addEventListener("click", (event) => {
  if (event.target === applyModal) applyModal.close();
});

document.querySelectorAll('input[name="has-usi"]').forEach((input) => {
  input.addEventListener("change", () => {
    const showUsi = input.checked && input.value === "Yes";
    usiField.hidden = !showUsi;
    usiInput.required = showUsi;
    if (!showUsi) usiInput.value = "";
  });
});

applyTooltipButton?.addEventListener("click", (event) => {
  event.stopPropagation();
  const isExpanded = applyTooltipButton.getAttribute("aria-expanded") === "true";
  applyTooltipButton.setAttribute("aria-expanded", String(!isExpanded));
  applyTooltip.hidden = isExpanded;
});

document.addEventListener("click", (event) => {
  if (!applyTooltip?.hidden && !event.target.closest(".apply-tooltip")) {
    applyTooltip.hidden = true;
    applyTooltipButton.setAttribute("aria-expanded", "false");
  }
});

applyForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!applyForm.reportValidity()) return;
  applyStatus.textContent =
    "The application form is ready, but it is not connected to a submission service yet.";
});

const heroHeading = document.querySelector(".course-hero h1");
const heroPill = document.querySelector(".course-hero__qualification");

function setHeroBackgroundHeight() {
  if (!heroHeading || !heroPill) return;
  const headingBottom = heroHeading.getBoundingClientRect().bottom + window.scrollY;
  const pillRect = heroPill.getBoundingClientRect();
  const pillTop = pillRect.height
    ? pillRect.top + window.scrollY
    : headingBottom + 80;
  document.documentElement.style.setProperty(
    "--hero-bg-height",
    `${(headingBottom + pillTop) / 2}px`,
  );
}

setHeroBackgroundHeight();
window.addEventListener("resize", setHeroBackgroundHeight);
if (document.fonts?.ready) document.fonts.ready.then(setHeroBackgroundHeight);
