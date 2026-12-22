// Temporary: the API utils still call the global $.ajax that the old asset
// pipeline provided. Removed when the utils move to fetch (issue #5).
import jQuery from "jquery";

window.$ = window.jQuery = jQuery;

jQuery.ajaxSetup({
  beforeSend(xhr) {
    const token = document.querySelector('meta[name="csrf-token"]')?.content;
    if (token) xhr.setRequestHeader("X-CSRF-Token", token);
  },
});
