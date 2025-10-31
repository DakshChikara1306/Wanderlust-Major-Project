// ================== Bootstrap Form Validation Script ==================

// Immediately Invoked Function Expression (IIFE) to avoid polluting global scope
(() => {
  'use strict'; // Enable strict mode for better error-checking

  // ================== Select Forms ==================
  // Fetch all forms with the class 'needs-validation'
  const forms = document.querySelectorAll('.needs-validation');

  // ================== Loop & Add Event Listeners ==================
  // Convert NodeList to Array and iterate
  Array.from(forms).forEach(form => {
      form.addEventListener('submit', event => {
          
          // If the form is invalid, prevent submission
          if (!form.checkValidity()) {
              event.preventDefault(); // Stop form from submitting
              event.stopPropagation(); // Stop event from bubbling up
          }

          // Add Bootstrap's validation class to trigger visual feedback
          form.classList.add('was-validated');

      }, false);
  });
})();
