document.querySelectorAll("[data-accordion-button]").forEach((button) => {
  button.addEventListener("click", () => {
    const panel = document.getElementById(button.getAttribute("aria-controls"));
    const isExpanded = button.getAttribute("aria-expanded") === "true";

    document.querySelectorAll("[data-accordion-button]").forEach((otherButton) => {
      const otherPanel = document.getElementById(
        otherButton.getAttribute("aria-controls"),
      );
      otherButton.setAttribute("aria-expanded", "false");
      otherButton.querySelector("span").textContent = "+";
      if (otherPanel) otherPanel.hidden = true;
    });

    if (!isExpanded && panel) {
      button.setAttribute("aria-expanded", "true");
      button.querySelector("span").textContent = "−";
      panel.hidden = false;
    }
  });
});
