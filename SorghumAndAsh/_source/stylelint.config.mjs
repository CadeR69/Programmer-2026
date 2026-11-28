// stylelint-config-standard, with one rule off, as in salon_elite: it reports
// pairs like `.site-nav a:hover` and `.footer-links a` that never match the same
// element, and reordering the file to silence it would scatter related rules.
export default {
  extends: "stylelint-config-standard",
  rules: {
    "no-descending-specificity": null,
  },
};
