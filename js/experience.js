/* Auto-updating years of experience.
   Any element with data-years-since="YYYY" shows (currentYear - startYear + 1)+.
   The founding year 2025 therefore shows 2+ in 2026, 3+ in 2027, and so on. */
(function () {
  var DEFAULT_START_YEAR = 2025;

  function updateYears() {
    var currentYear = new Date().getFullYear();
    var nodes = document.querySelectorAll('[data-years-since]');

    for (var i = 0; i < nodes.length; i++) {
      var startYear = parseInt(nodes[i].getAttribute('data-years-since'), 10);
      if (isNaN(startYear)) startYear = DEFAULT_START_YEAR;

      var years = currentYear - startYear + 1;
      if (years < 1) years = 1;

      nodes[i].textContent = years + '+';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', updateYears);
  } else {
    updateYears();
  }
})();
