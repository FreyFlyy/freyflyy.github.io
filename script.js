/* FreyFlyy — aggiornamenti pagina e slideshow immagini */

(() => {
  "use strict";

  /**
   * Aggiorna automaticamente l'anno nel footer.
   */
  function updateYear() {
    const yearElement = document.querySelector("#year");

    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  }

  /**
   * Trasforma ogni figure.photo con almeno due immagini in uno slideshow.
   * Con una sola immagine lascia tutto com'è.
   */
  function initCarousels() {
    const figures = document.querySelectorAll("figure.photo");

    figures.forEach((figure) => {
      const images = [...figure.children].filter(
        (child) => child.tagName === "IMG"
      );

      if (images.length < 2) {
        return;
      }

      const total = images.length;
      let index = 0;

      figure.classList.add("is-carousel");

      const viewport = document.createElement("div");
      viewport.className = "carousel-viewport";

      const track = document.createElement("div");
      track.className = "carousel-track";

      images.forEach((img) => {
        const slide = document.createElement("div");
        slide.className = "carousel-slide";

        const src = img.getAttribute("src");

        if (src) {
          slide.style.setProperty("--slide-bg", `url("${src}")`);
        }

        img.setAttribute("draggable", "false");
        img.loading = "eager";
        slide.appendChild(img);
        track.appendChild(slide);
      });

      viewport.appendChild(track);

      const prevButton = document.createElement("button");
      prevButton.type = "button";
      prevButton.className = "carousel-btn carousel-prev";
      prevButton.setAttribute("aria-label", "Previous image");
      prevButton.textContent = "‹";

      const nextButton = document.createElement("button");
      nextButton.type = "button";
      nextButton.className = "carousel-btn carousel-next";
      nextButton.setAttribute("aria-label", "Next image");
      nextButton.textContent = "›";

      const counter = document.createElement("span");
      counter.className = "carousel-counter";
      counter.setAttribute("aria-live", "polite");

      figure.replaceChildren(viewport, prevButton, nextButton, counter);

      /**
       * Mantiene l'altezza del carrellino pari a quella della foto più alta
       * (alla larghezza impostata dal CSS). Le foto più basse restano intere
       * e i bordi liberi vengono riempiti dalla copia sfocata dell'immagine.
       */
      function updateCarouselRatio() {
        let tallest = null;

        images.forEach((img) => {
          if (img.naturalWidth === 0 || img.naturalHeight === 0) {
            return;
          }

          if (
            !tallest ||
            img.naturalHeight / img.naturalWidth >
              tallest.naturalHeight / tallest.naturalWidth
          ) {
            tallest = img;
          }
        });

        if (!tallest) {
          return;
        }

        viewport.style.aspectRatio =
          `${tallest.naturalWidth} / ${tallest.naturalHeight}`;
      }

      function update() {
        track.style.transform = `translateX(-${index * 100}%)`;
        counter.textContent = `${index + 1} / ${total}`;

        images.forEach((img, i) => {
          if (i === index) {
            img.removeAttribute("aria-hidden");
          } else {
            img.setAttribute("aria-hidden", "true");
          }
        });
      }

      images.forEach((img) => {
        img.addEventListener("load", updateCarouselRatio);
      });

      updateCarouselRatio();
      update();

      function goTo(nextIndex) {
        const wrapped = ((nextIndex % total) + total) % total;

        if (wrapped === index) {
          return;
        }

        index = wrapped;
        update();
      }

      prevButton.addEventListener("click", (event) => {
        goTo(index - 1);

        if (event.detail > 0) {
          prevButton.blur();
        }
      });

      nextButton.addEventListener("click", (event) => {
        goTo(index + 1);

        if (event.detail > 0) {
          nextButton.blur();
        }
      });

      /* Swipe con touch, trascinamento col mouse o scroll orizzontale */
      let pointerStartX = null;
      let lastWheelAt = 0;

      viewport.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) {
          return;
        }

        pointerStartX = event.clientX;
        viewport.setPointerCapture?.(event.pointerId);
      });

      viewport.addEventListener("pointerup", (event) => {
        if (pointerStartX === null) {
          return;
        }

        const deltaX = event.clientX - pointerStartX;
        pointerStartX = null;

        if (Math.abs(deltaX) > 40) {
          goTo(deltaX < 0 ? index + 1 : index - 1);
        }
      });

      viewport.addEventListener("pointercancel", () => {
        pointerStartX = null;
      });

      figure.addEventListener(
        "wheel",
        (event) => {
          if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
            return;
          }

          if (Math.abs(event.deltaX) < 12) {
            return;
          }

          const now = Date.now();

          if (now - lastWheelAt < 450) {
            return;
          }

          lastWheelAt = now;
          goTo(event.deltaX > 0 ? index + 1 : index - 1);
        },
        { passive: true }
      );
    });
  }

  /**
   * Gestisce la lingua della pagina: inglese di default,
   * con pulsante per passare all'italiano e ritorno.
   */
  function initLanguage() {
    const toggleButton = document.querySelector("#lang-toggle");

    const textItems = [
      ...document.querySelectorAll("[data-it]")
    ].map((element) => ({
      element,
      en: element.textContent,
      it: element.dataset.it
    }));

    const altItems = [
      ...document.querySelectorAll("[data-it-alt]")
    ].map((element) => ({
      element,
      en: element.getAttribute("alt") || "",
      it: element.dataset.itAlt
    }));

    const ariaItems = [
      ...document.querySelectorAll("[data-it-aria-label]")
    ].map((element) => ({
      element,
      en: element.getAttribute("aria-label") || "",
      it: element.dataset.itAriaLabel
    }));

    const contentItems = [
      ...document.querySelectorAll("[data-it-content]")
    ].map((element) => ({
      element,
      en: element.getAttribute("content") || "",
      it: element.dataset.itContent
    }));

    let language = "en";

    try {
      const saved = localStorage.getItem("freyflyy-lang");

      if (saved === "it" || saved === "en") {
        language = saved;
      }
    } catch {
      /* localStorage non disponibile */
    }

    function applyLanguage(nextLanguage) {
      language = nextLanguage;
      const isItalian = language === "it";

      document.documentElement.lang = isItalian ? "it" : "en";

      textItems.forEach(({ element, en, it }) => {
        element.textContent = isItalian ? it : en;
      });

      altItems.forEach(({ element, en, it }) => {
        element.setAttribute("alt", isItalian ? it : en);
      });

      ariaItems.forEach(({ element, en, it }) => {
        element.setAttribute("aria-label", isItalian ? it : en);
      });

      contentItems.forEach(({ element, en, it }) => {
        element.setAttribute("content", isItalian ? it : en);
      });

      document.querySelectorAll(".carousel-prev").forEach((button) => {
        button.setAttribute(
          "aria-label",
          isItalian ? "Immagine precedente" : "Previous image"
        );
      });

      document.querySelectorAll(".carousel-next").forEach((button) => {
        button.setAttribute(
          "aria-label",
          isItalian ? "Immagine successiva" : "Next image"
        );
      });

      if (toggleButton) {
        toggleButton.textContent = isItalian ? "EN" : "IT";
        toggleButton.setAttribute(
          "aria-label",
          isItalian ? "Passa alla versione inglese" : "Switch to Italian"
        );
      }
    }

    if (toggleButton) {
      toggleButton.addEventListener("click", () => {
        const nextLanguage = language === "it" ? "en" : "it";

        try {
          localStorage.setItem("freyflyy-lang", nextLanguage);
        } catch {
          /* localStorage non disponibile */
        }

        applyLanguage(nextLanguage);
      });
    }

    applyLanguage(language);
  }

  /**
   * Recupera l'ultima release stabile di Redoubt e aggiorna il badge versione.
   * L'endpoint releases/latest ignora prerelease e draft.
   */
  function initRedoubtVersion() {
    const versionElement = document.querySelector("#redoubt-version");

    if (!versionElement) {
      return;
    }

    fetch("https://api.github.com/repos/FreyFlyy/Redoubt/releases/latest", {
      headers: {
        Accept: "application/vnd.github+json"
      }
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`GitHub API error: ${response.status}`);
        }

        return response.json();
      })
      .then((release) => {
        const source = String(release.tag_name || release.name || "").trim();
        const match = /^v?(\d+\.\d+\.\d+)/.exec(source);

        if (match) {
          versionElement.textContent = `v${match[1]}`;
        }
      })
      .catch(() => {
        /* In caso di errore resta la versione di fallback nell'HTML */
      });
  }

  updateYear();
  initCarousels();
  initLanguage();
  initRedoubtVersion();
})();
