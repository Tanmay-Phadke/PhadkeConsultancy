/**
 * ============================================================================
 * Phadke Consultancy — Central Configuration & Interactive Functionality
 * ============================================================================
 * Update the CONFIG object below with your verified business details before
 * publishing. All WhatsApp buttons, Google Form links, contact placeholders,
 * and location embeds read automatically from this single configuration block.
 */

const CONFIG = {
  // Enter your WhatsApp Business number in international format WITHOUT '+' or spaces.
  // India (+91) + 10-digit mobile number:
  WHATSAPP_NUMBER: "918767185895",

  // Published Google Form share link:
  GOOGLE_FORM_URL: "https://forms.gle/DTkUSeU3wcL8r48P8",

  // Set to true only when using the full docs.google.com/forms/.../viewform URL
  // (shortened forms.gle links open in a new tab and do not support iframe embedding).
  ENABLE_GOOGLE_FORM_EMBED: false,

  // Official contact email address
  CONTACT_EMAIL: "crpchetu600@gmail.com",

  // Verified office street address
  BUSINESS_ADDRESS: "GF-2, Bernardo complex, shop no, 10/272, opposite Govt Higher Secondary, Massorde, Valpoy, Goa 403506",

  // Paste the 'src' URL from Google Maps -> Share -> Embed a map
  GOOGLE_MAPS_EMBED_URL: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3844.0972706000157!2d74.1353841756524!3d15.532915385071767!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbfa1e87b512aff%3A0x6e4f3be21cfaf569!2sPhadke%20Consultancy!5e0!3m2!1sen!2sin!4v1796887621791!5m2!1sen!2sin"
};

// Default general WhatsApp enquiry message
const GENERAL_WHATSAPP_MESSAGE =
  "Hello Phadke Consultancy, I would like to enquire about your services.";

/* ==========================================================================
   Helper Functions
   ========================================================================== */

function isConfiguredValue(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  return trimmed.length > 0 && !trimmed.startsWith("ADD_YOUR_");
}

function isValidHttpUrl(value) {
  if (!isConfiguredValue(value)) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getSanitizedWhatsAppDigits(rawNumber) {
  if (!isConfiguredValue(rawNumber)) return "";
  const digits = rawNumber.replace(/\D/g, "");
  return digits.length >= 8 ? digits : "";
}

function buildWhatsAppUrl(digits, message) {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${digits}?text=${encodedMessage}`;
}

function buildGoogleFormEmbedUrl(formUrl) {
  try {
    const parsed = new URL(formUrl.trim());
    if (!parsed.searchParams.has("embedded")) {
      parsed.searchParams.set("embedded", "true");
    }
    return parsed.toString();
  } catch {
    return formUrl;
  }
}

/* ==========================================================================
   Notice Modal (for unconfigured placeholders)
   ========================================================================== */

let lastFocusedElement = null;

function openNotice(title, message) {
  const backdrop = document.getElementById("notice-backdrop");
  const titleEl = document.getElementById("notice-title");
  const messageEl = document.getElementById("notice-message");
  const okBtn = document.getElementById("notice-ok-btn");

  if (!backdrop || !titleEl || !messageEl) return;

  lastFocusedElement = document.activeElement;
  titleEl.textContent = title;
  messageEl.textContent = message;
  backdrop.hidden = false;

  if (okBtn) {
    okBtn.focus();
  }
}

function closeNotice() {
  const backdrop = document.getElementById("notice-backdrop");
  if (!backdrop || backdrop.hidden) return;

  backdrop.hidden = true;
  if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
    lastFocusedElement.focus();
  }
}

function initNoticeDialog() {
  const backdrop = document.getElementById("notice-backdrop");
  const closeBtn = document.getElementById("notice-close-btn");
  const okBtn = document.getElementById("notice-ok-btn");

  if (closeBtn) closeBtn.addEventListener("click", closeNotice);
  if (okBtn) okBtn.addEventListener("click", closeNotice);

  if (backdrop) {
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) {
        closeNotice();
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeNotice();
    }
  });
}

/* ==========================================================================
   Navigation & Scroll Behaviour
   ========================================================================== */

function initNavigation() {
  const header = document.querySelector(".site-header");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link, .nav-cta");

  function setMenuOpen(isOpen) {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navMenu.classList.toggle("is-open", isOpen);
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const currentlyOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener("click", (event) => {
      if (header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    });
  }

  // Sticky header elevation on scroll
  function updateHeaderScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }

  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  // Highlight active section link
  const sections = document.querySelectorAll("main section[id]");
  const menuLinks = document.querySelectorAll(".nav-links .nav-link");

  if ("IntersectionObserver" in window && sections.length > 0 && menuLinks.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = entry.target.getAttribute("id");
            menuLinks.forEach((link) => {
              const href = link.getAttribute("href");
              link.classList.toggle("is-active", href === `#${activeId}`);
            });
          }
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* ==========================================================================
   WhatsApp Integration
   ========================================================================== */

function initWhatsAppLinks() {
  const digits = getSanitizedWhatsAppDigits(CONFIG.WHATSAPP_NUMBER);
  const whatsappStatusEl = document.getElementById("whatsapp-status");

  const generalTriggers = document.querySelectorAll("[data-whatsapp-general]");
  const serviceTriggers = document.querySelectorAll("[data-whatsapp-service]");

  generalTriggers.forEach((trigger) => {
    if (digits) {
      trigger.setAttribute("href", buildWhatsAppUrl(digits, GENERAL_WHATSAPP_MESSAGE));
    } else {
      trigger.setAttribute("href", "https://wa.me/");
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        if (whatsappStatusEl) {
          whatsappStatusEl.textContent =
            "WhatsApp number is not configured yet. Please update WHATSAPP_NUMBER in script.js.";
          whatsappStatusEl.classList.add("is-warning");
        }
        openNotice(
          "WhatsApp Not Configured Yet",
          "The consultancy's WhatsApp Business number has not been added yet. Update WHATSAPP_NUMBER inside script.js to activate direct WhatsApp enquiries."
        );
      });
    }
  });

  serviceTriggers.forEach((trigger) => {
    const serviceName = trigger.getAttribute("data-whatsapp-service") || "consultancy";
    const serviceMessage = `Hello Phadke Consultancy, I would like to enquire about your ${serviceName} services.`;

    if (digits) {
      trigger.setAttribute("href", buildWhatsAppUrl(digits, serviceMessage));
    } else {
      trigger.setAttribute("href", "https://wa.me/");
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        openNotice(
          "WhatsApp Not Configured Yet",
          `To enable direct WhatsApp enquiries for ${serviceName}, add your WhatsApp Business number to WHATSAPP_NUMBER in script.js.`
        );
      });
    }
  });
}

/* ==========================================================================
   Google Forms Integration
   ========================================================================== */

function initGoogleForms() {
  const formConfigured = isValidHttpUrl(CONFIG.GOOGLE_FORM_URL);
  const formTriggers = document.querySelectorAll("[data-google-form-trigger]");
  const formStatusEl = document.getElementById("google-form-status");
  const embedWrapper = document.getElementById("google-form-embed-wrapper");
  const embedIframe = document.getElementById("google-form-iframe");

  formTriggers.forEach((trigger) => {
    if (formConfigured) {
      trigger.setAttribute("href", CONFIG.GOOGLE_FORM_URL.trim());
      trigger.setAttribute("target", "_blank");
      trigger.setAttribute("rel", "noopener noreferrer");
    } else {
      trigger.setAttribute("href", "#contact");
      trigger.removeAttribute("target");
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        if (formStatusEl) {
          formStatusEl.textContent =
            "The enquiry form link has not been configured yet. Please add GOOGLE_FORM_URL in script.js.";
          formStatusEl.classList.add("is-warning");
        }
        openNotice(
          "Enquiry Form Not Configured Yet",
          "The Google Form URL has not been added yet. Once created, paste your Google Form URL into GOOGLE_FORM_URL inside script.js."
        );
      });
    }
  });

  // Optional embedded Google Form (enabled only when URL is valid & opt-in flag is true)
  if (formConfigured && CONFIG.ENABLE_GOOGLE_FORM_EMBED && embedWrapper && embedIframe) {
    embedIframe.src = buildGoogleFormEmbedUrl(CONFIG.GOOGLE_FORM_URL);
    embedWrapper.hidden = false;
  }
}

/* ==========================================================================
   Location & Contact Details Sync
   ========================================================================== */

function initLocationAndDetails() {
  const hasAddress = isConfiguredValue(CONFIG.BUSINESS_ADDRESS);
  const hasMapEmbed = isValidHttpUrl(CONFIG.GOOGLE_MAPS_EMBED_URL);

  const locationPlaceholder = document.getElementById("location-placeholder");
  const locationConfigured = document.getElementById("location-configured");
  const configuredAddressText = document.getElementById("configured-address-text");
  const openGoogleMapsLink = document.getElementById("open-google-maps-link");
  const mapPlaceholderNote = document.getElementById("map-placeholder-note");
  const mapEmbedContainer = document.getElementById("map-embed-container");
  const mapIframe = document.getElementById("google-maps-iframe");

  if ((hasAddress || hasMapEmbed) && locationPlaceholder && locationConfigured) {
    locationPlaceholder.hidden = true;
    locationConfigured.hidden = false;

    if (configuredAddressText) {
      configuredAddressText.textContent = hasAddress
        ? CONFIG.BUSINESS_ADDRESS.trim()
        : "Office address pending update.";
    }

    if (hasAddress && openGoogleMapsLink) {
      openGoogleMapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        CONFIG.BUSINESS_ADDRESS.trim()
      )}`;
      openGoogleMapsLink.hidden = false;
    }

    if (hasMapEmbed && mapEmbedContainer && mapIframe) {
      mapIframe.src = CONFIG.GOOGLE_MAPS_EMBED_URL.trim();
      mapEmbedContainer.hidden = false;
      if (mapPlaceholderNote) mapPlaceholderNote.hidden = true;
    } else if (mapPlaceholderNote) {
      mapPlaceholderNote.hidden = false;
    }
  }

  // Footer placeholders & dynamic year
  const footerEmail = document.getElementById("footer-email");
  const footerPhone = document.getElementById("footer-phone");
  const footerAddress = document.getElementById("footer-address");
  const currentYearEl = document.getElementById("current-year");

  if (footerEmail) {
    if (isConfiguredValue(CONFIG.CONTACT_EMAIL)) {
      const email = CONFIG.CONTACT_EMAIL.trim();
      const emailLink = document.createElement("a");
      emailLink.href = `mailto:${email}`;
      emailLink.textContent = email;
      footerEmail.replaceChildren(emailLink);
    } else {
      footerEmail.textContent = "[Email Address Placeholder]";
    }
  }

  if (footerPhone) {
    const digits = getSanitizedWhatsAppDigits(CONFIG.WHATSAPP_NUMBER);
    if (digits) {
      const waLink = document.createElement("a");
      waLink.href = buildWhatsAppUrl(digits, GENERAL_WHATSAPP_MESSAGE);
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.textContent = digits.startsWith("91") && digits.length === 12
        ? `+91 ${digits.slice(2)}`
        : `+${digits}`;
      footerPhone.replaceChildren(waLink);
    } else {
      footerPhone.textContent = "[WhatsApp Number Placeholder]";
    }
  }

  if (footerAddress) {
    footerAddress.textContent = hasAddress
      ? CONFIG.BUSINESS_ADDRESS.trim()
      : "[Office Address Placeholder]";
  }

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  // Placeholder social media links
  const placeholderLinks = document.querySelectorAll("[data-placeholder-link]");
  placeholderLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const label = link.getAttribute("data-placeholder-link") || "Social media link";
      openNotice(
        "Social Profile Placeholder",
        `This ${label} is a placeholder until the official social media URL is added.`
      );
    });
  });
}

/* ==========================================================================
   Initialize Application
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initNoticeDialog();
  initNavigation();
  initWhatsAppLinks();
  initGoogleForms();
  initLocationAndDetails();
});
