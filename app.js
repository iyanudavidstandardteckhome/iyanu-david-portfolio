(() => {
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") !== "true";
      navToggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    });
    nav.addEventListener("click", (event) => {
      if (event.target instanceof HTMLAnchorElement && window.matchMedia("(max-width: 760px)").matches) {
        navToggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      }
    });
  }

  const form = document.getElementById("contact-form");
  if (!form) return;

  const fields = document.getElementById("contact-fields");
  const notice = document.getElementById("setup-notice");
  const status = document.getElementById("form-status");
  const submitButton = document.getElementById("contact-submit");
  const config = window.PORTFOLIO_CONFIG || {};
  const endpoint = typeof config.contactFunctionUrl === "string" ? config.contactFunctionUrl.trim() : "";
  const publishableKey = typeof config.publishableKey === "string" ? config.publishableKey.trim() : "";
  let endpointIsValid = false;

  try {
    const parsedEndpoint = new URL(endpoint);
    endpointIsValid = parsedEndpoint.protocol === "https:"
      && parsedEndpoint.hostname.endsWith(".supabase.co")
      && parsedEndpoint.pathname === "/functions/v1/submit-portfolio-contact"
      && !parsedEndpoint.username
      && !parsedEndpoint.password
      && !parsedEndpoint.search
      && !parsedEndpoint.hash;
  } catch {
    endpointIsValid = false;
  }

  if (!fields || !notice || !status || !submitButton) return;
  if (!endpointIsValid || !publishableKey) {
    fields.disabled = true;
    submitButton.disabled = true;
    notice.hidden = false;
    return;
  }

  fields.disabled = false;
  submitButton.disabled = false;
  notice.hidden = true;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const payload = {
      fullName: String(formData.get("fullName") || ""),
      email: String(formData.get("email") || ""),
      serviceInterest: String(formData.get("serviceInterest") || ""),
      projectSummary: String(formData.get("projectSummary") || ""),
      consent: formData.get("consent") === "on",
      website: String(formData.get("website") || "")
    };

    submitButton.disabled = true;
    status.dataset.state = "";
    status.textContent = "Sending your message securely…";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": publishableKey
        },
        body: JSON.stringify(payload)
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The secure form service returned an invalid response.");
      }
      if (!response.ok) {
        const message = result && typeof result.error === "string" ? result.error : "The form could not be submitted. Please try again later.";
        throw new Error(message);
      }
      if (!result || result.ok !== true) {
        throw new Error("The secure form service could not confirm submission.");
      }
      form.reset();
      status.textContent = "Thanks — your message was received. The site owner will review it in the private lead dashboard.";
    } catch (error) {
      status.dataset.state = "error";
      status.textContent = error instanceof Error
        ? error.message
        : "The form could not be submitted. Please try again later.";
    } finally {
      submitButton.disabled = false;
    }
  });
})();
