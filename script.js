/* FreyFlyy — interazioni del portfolio */

(() => {
  "use strict";

  const cards = [
    ...document.querySelectorAll("#project-grid .card")
  ];

  const buttons = [
    ...document.querySelectorAll("[data-filter]")
  ];

  const search = document.querySelector("#project-search");
  const empty = document.querySelector("#project-empty");

  let activeFilter = "all";

  /**
   * Aggiorna la visibilità dei progetti in base
   * alla categoria selezionata e al testo cercato.
   */
  function updateProjects() {
    const query = search.value
      .trim()
      .toLocaleLowerCase("it");

    let visibleCount = 0;

    for (const card of cards) {
      const categoryMatches =
        activeFilter === "all" ||
        card.dataset.category === activeFilter;

      const textMatches = card.textContent
        .toLocaleLowerCase("it")
        .includes(query);

      const isVisible = categoryMatches && textMatches;

      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount++;
      }
    }

    empty.hidden = visibleCount > 0;
  }

  /**
   * Gestisce i filtri per categoria e aggiorna
   * lo stato accessibile dei pulsanti.
   */
  function setupFilters() {
    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;

        buttons.forEach((item) => {
          const isActive = item === button;

          item.setAttribute(
            "aria-pressed",
            String(isActive)
          );
        });

        updateProjects();
      });
    });
  }

  /**
   * Attiva la ricerca in tempo reale.
   */
  function setupSearch() {
    search.addEventListener("input", updateProjects);
  }

  /**
   * Aggiorna automaticamente l'anno nel footer.
   */
  function updateYear() {
    const year = new Date().getFullYear();
    const yearElement = document.querySelector("#year");

    if (yearElement) {
      yearElement.textContent = year;
    }

    const heroYear = document.querySelector("#hero-year");

    if (heroYear) {
      heroYear.textContent = year;
    }
  }

  setupFilters();
  setupSearch();
  updateYear();
})();