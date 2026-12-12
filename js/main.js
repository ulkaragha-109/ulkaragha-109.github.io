const menuButton = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#primary-navigation");

if (menuButton && navigation) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
    navigation.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "Open menu" : "Close menu");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) {
      closeMenu();
    }
  });
}

const ambientToggle = document.querySelector("#ambient-sound-toggle");

if (ambientToggle) {
  const AMBIENT_PREFERENCE_KEY = "ulkar-cosmic-ambient-enabled";
  const AmbientAudioContext = window.AudioContext || window.webkitAudioContext;
  let ambientEnabled = false;
  let ambientUnavailable = false;
  let ambientContext = null;
  let ambientMasterGain = null;
  let ambientStopTimer = null;

  try {
    ambientEnabled = window.localStorage.getItem(AMBIENT_PREFERENCE_KEY) === "true";
  } catch (error) {
    console.error("Could not read the ambient sound preference from localStorage.", error);
  }

  const updateAmbientToggle = () => {
    ambientToggle.classList.toggle("is-active", ambientEnabled && !ambientUnavailable);
    ambientToggle.disabled = ambientUnavailable;
    ambientToggle.setAttribute("aria-pressed", String(ambientEnabled && !ambientUnavailable));
    ambientToggle.setAttribute(
      "aria-label",
      ambientUnavailable
        ? "Ambient sound unavailable"
        : ambientEnabled
          ? ambientContext
            ? "Mute ambient sound"
            : "Start ambient sound"
          : "Enable ambient sound",
    );
    ambientToggle.title = ambientUnavailable
      ? "Ambient sound is unavailable in this browser"
      : ambientEnabled
        ? ambientContext
          ? "Mute ambient sound"
          : "Start ambient sound"
        : "Enable ambient sound";
  };

  const saveAmbientPreference = () => {
    try {
      window.localStorage.setItem(AMBIENT_PREFERENCE_KEY, String(ambientEnabled));
    } catch (error) {
      console.error("Could not save the ambient sound preference to localStorage.", error);
    }
  };

  const markAmbientUnavailable = (message, error) => {
    ambientUnavailable = true;
    console.error(message, error);
    updateAmbientToggle();
  };

  const rampAmbientGain = (targetGain, duration) => {
    const now = ambientContext.currentTime;
    const gain = ambientMasterGain.gain;
    if (typeof gain.cancelAndHoldAtTime === "function") {
      gain.cancelAndHoldAtTime(now);
    } else {
      const currentGain = Math.max(gain.value, 0.0001);
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(currentGain, now);
    }
    gain.linearRampToValueAtTime(targetGain, now + duration);
  };

  const startAmbientAudio = () => {
    if (!ambientEnabled || ambientUnavailable) {
      return;
    }

    if (!AmbientAudioContext) {
      markAmbientUnavailable("The Web Audio API is not supported in this browser.");
      return;
    }

    removeAmbientGestureListeners();

    if (ambientStopTimer !== null) {
      window.clearTimeout(ambientStopTimer);
      ambientStopTimer = null;
    }

    if (!ambientContext) {
      try {
        ambientContext = new AmbientAudioContext();
        const lowPass = ambientContext.createBiquadFilter();
        lowPass.type = "lowpass";
        lowPass.frequency.setValueAtTime(590, ambientContext.currentTime);
        lowPass.Q.setValueAtTime(0.65, ambientContext.currentTime);

        ambientMasterGain = ambientContext.createGain();
        ambientMasterGain.gain.setValueAtTime(0.0001, ambientContext.currentTime);
        lowPass.connect(ambientMasterGain);
        ambientMasterGain.connect(ambientContext.destination);

        [
          { frequency: 130.81, gain: 0.34 },
          { frequency: 164.81, gain: 0.25 },
          { frequency: 196, gain: 0.19 },
          { frequency: 261.63, gain: 0.11 },
        ].forEach(({ frequency, gain }, index) => {
          const oscillator = ambientContext.createOscillator();
          const voiceGain = ambientContext.createGain();
          oscillator.type = "sine";
          oscillator.frequency.setValueAtTime(frequency, ambientContext.currentTime);
          oscillator.detune.setValueAtTime((index - 1.5) * 2, ambientContext.currentTime);
          voiceGain.gain.setValueAtTime(gain, ambientContext.currentTime);
          oscillator.connect(voiceGain);
          voiceGain.connect(lowPass);
          oscillator.start();
        });

        const shimmer = ambientContext.createOscillator();
        const shimmerDepth = ambientContext.createGain();
        shimmer.type = "sine";
        shimmer.frequency.setValueAtTime(0.08, ambientContext.currentTime);
        shimmerDepth.gain.setValueAtTime(105, ambientContext.currentTime);
        shimmer.connect(shimmerDepth);
        shimmerDepth.connect(lowPass.frequency);
        shimmer.start();
      } catch (error) {
        const failedContext = ambientContext;
        ambientContext = null;
        ambientMasterGain = null;
        markAmbientUnavailable("Could not create the ambient sound.", error);
        if (failedContext && failedContext.state !== "closed") {
          failedContext.close().catch((closeError) => {
            console.error("Could not close the failed ambient audio context.", closeError);
          });
        }
        return;
      }
    }

    if (ambientContext.state === "suspended") {
      ambientContext.resume().catch((error) => {
        markAmbientUnavailable("Could not resume the ambient audio context.", error);
      });
    }

    rampAmbientGain(0.03, 2.5);
    updateAmbientToggle();
  };

  const stopAmbientAudio = () => {
    if (!ambientContext || !ambientMasterGain) {
      return;
    }

    const contextToClose = ambientContext;
    rampAmbientGain(0.0001, 1.2);

    ambientStopTimer = window.setTimeout(() => {
      if (ambientContext !== contextToClose) {
        return;
      }

      ambientContext = null;
      ambientMasterGain = null;
      ambientStopTimer = null;
      contextToClose.close().catch((error) => {
        console.error("Could not close the ambient audio context.", error);
      });
    }, 1400);
  };

  const startAfterFirstGesture = (event) => {
    const eventTarget = event.target instanceof Element ? event.target : null;
    if (eventTarget?.closest("#ambient-sound-toggle")) {
      return;
    }
    startAmbientAudio();
  };

  const removeAmbientGestureListeners = () => {
    document.removeEventListener("pointerdown", startAfterFirstGesture);
    document.removeEventListener("keydown", startAfterFirstGesture);
  };

  ambientToggle.addEventListener("click", () => {
    if (ambientEnabled && !ambientContext) {
      startAmbientAudio();
      return;
    }

    ambientEnabled = !ambientEnabled;
    saveAmbientPreference();
    updateAmbientToggle();
    if (ambientEnabled) {
      startAmbientAudio();
    } else {
      stopAmbientAudio();
    }
  });
  document.addEventListener("pointerdown", startAfterFirstGesture, { passive: true });
  document.addEventListener("keydown", startAfterFirstGesture);
  updateAmbientToggle();
}

const progressBar = document.querySelector(".scroll-progress__bar");

if (progressBar) {
  let progressUpdateQueued = false;

  const updateScrollProgress = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    progressBar.style.setProperty("--scroll-progress", `${progress}%`);
    progressUpdateQueued = false;
  };

  const queueScrollProgressUpdate = () => {
    if (!progressUpdateQueued) {
      progressUpdateQueued = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  };

  window.addEventListener("scroll", queueScrollProgressUpdate, { passive: true });
  window.addEventListener("resize", queueScrollProgressUpdate, { passive: true });
  updateScrollProgress();
}

const projectFilters = [...document.querySelectorAll(".project-filter")];
const projectCards = [...document.querySelectorAll(".project-card[data-category]")];

if (projectFilters.length && projectCards.length) {
  projectFilters.forEach((filterButton) => {
    filterButton.addEventListener("click", () => {
      const selectedCategory = filterButton.dataset.filter;

      projectFilters.forEach((button) => {
        const isSelected = button === filterButton;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });

      projectCards.forEach((card) => {
        card.hidden = selectedCategory !== "all" && card.dataset.category !== selectedCategory;
      });
    });
  });
}

const projectModal = document.querySelector("#project-modal");
const modalCloseButton = projectModal?.querySelector(".modal__close");
const modalTitle = projectModal?.querySelector("#project-modal-title");
const modalCategory = projectModal?.querySelector("#project-modal-category");
const modalDescription = projectModal?.querySelector("#project-modal-description");
const modalSkills = projectModal?.querySelector("#project-modal-skills");
const modalAction = projectModal?.querySelector("#project-modal-action");

if (projectModal && modalCloseButton && modalTitle && modalCategory && modalDescription && modalSkills && modalAction) {
  let lastModalTrigger = null;

  const closeProjectModal = () => {
    if (projectModal.hidden) {
      return;
    }

    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastModalTrigger?.focus();
    window.setTimeout(() => {
      if (!projectModal.classList.contains("is-open")) {
        projectModal.hidden = true;
      }
    }, 190);
  };

  const openProjectModal = (trigger) => {
    const card = trigger.closest(".project-card");
    const title = card?.querySelector("h2");
    const category = card?.querySelector(".project-category");
    const description = card?.querySelector(".project-card__description");
    const action = card?.querySelector(".project-card__actions a[href]");

    if (!card || !title || !category || !description || !action) {
      return;
    }

    lastModalTrigger = trigger;
    modalTitle.textContent = title.textContent;
    modalCategory.textContent = category.textContent;
    modalDescription.textContent = description.textContent;
    modalSkills.replaceChildren(...[...card.querySelectorAll(".tag-list li")].map((tag) => tag.cloneNode(true)));
    modalAction.href = action.href;
    modalAction.textContent = action.textContent;
    modalAction.target = "_blank";
    modalAction.rel = "noopener noreferrer";

    projectModal.hidden = false;
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    window.requestAnimationFrame(() => {
      projectModal.classList.add("is-open");
      modalCloseButton.focus();
    });
  };

  document.querySelectorAll("[data-project-details]").forEach((trigger) => {
    trigger.addEventListener("click", () => openProjectModal(trigger));
  });

  modalCloseButton.addEventListener("click", closeProjectModal);
  projectModal.addEventListener("click", (event) => {
    if (event.target === projectModal) {
      closeProjectModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (projectModal.hidden) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeProjectModal();
      return;
    }

    if (event.key === "Tab") {
      const focusableElements = [...projectModal.querySelectorAll("button:not(:disabled), a[href]")];
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }
  });
}

document.querySelectorAll("[data-copy-email]").forEach((copyButton) => {
  const defaultLabel = copyButton.textContent;
  let resetTimer;

  copyButton.addEventListener("click", async () => {
    const email = copyButton.dataset.copyEmail;
    window.clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(email);
      copyButton.textContent = "Copied ✓";
    } catch (error) {
      copyButton.textContent = "Copy failed";
      console.error("Could not copy the email address to the clipboard.", error);
    }

    resetTimer = window.setTimeout(() => {
      copyButton.textContent = defaultLabel;
    }, 2000);
  });
});

const revealTargetSelector = [
  "main > section:not(.hero)",
  "main > section .hero-content",
  "main > section .hero-visual",
  "main > section .section-heading",
  "main > section .card",
].join(", ");
const revealTargets = [...document.querySelectorAll(revealTargetSelector)];
const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

if (revealTargets.length && "IntersectionObserver" in window && !prefersReducedMotion) {
  document.documentElement.classList.add("has-scroll-reveal");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: "0px 0px -8% 0px",
    threshold: 0.02,
  });
  const initiallyVisible = [];

  revealTargets.forEach((target) => {
    target.dataset.scrollReveal = "true";
    const staggerGroup = target.closest(".hero-grid, .content-grid, .project-grid, .contact-grid, .quest-grid, .volunteer-list")
      || target.parentElement;
    const siblings = [...staggerGroup.querySelectorAll(revealTargetSelector)];
    target.style.setProperty("--scroll-reveal-delay", `${Math.min(siblings.indexOf(target) + 1, 3) * 100}ms`);

    const bounds = target.getBoundingClientRect();
    if (bounds.top < window.innerHeight * 0.92 && bounds.bottom > 0) {
      initiallyVisible.push(target);
    } else {
      revealObserver.observe(target);
    }
  });

  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      initiallyVisible.forEach((target) => target.classList.add("is-revealed"));
    });
  });
}
