// Global Error Handling Mechanism

(function () {
    function logError(errorDetails) {
      console.error("Application Error:", errorDetails);
  
      // Future integration:
      // Send logs securely to monitoring service
    }
  
    function showFallbackMessage() {
      if (document.getElementById("global-error-message")) {
        return;
      }
  
      const errorBox = document.createElement("div");
  
      errorBox.id = "global-error-message";
  
      errorBox.innerText =
        "Something went wrong. Please refresh the page.";
  
      errorBox.style.position = "fixed";
      errorBox.style.bottom = "20px";
      errorBox.style.right = "20px";
      errorBox.style.background = "#ff4d4d";
      errorBox.style.color = "white";
      errorBox.style.padding = "12px 16px";
      errorBox.style.borderRadius = "8px";
      errorBox.style.zIndex = "9999";
  
      document.body.appendChild(errorBox);
    }
  
    window.onerror = function (
      message,
      source,
      lineno,
      colno,
      error
    ) {
      logError({
        type: "JavaScript Error",
        message,
        source,
        line: lineno,
        column: colno,
        error,
      });
  
      showFallbackMessage();
  
      return true;
    };
  
    window.addEventListener(
      "unhandledrejection",
      function (event) {
        logError({
          type: "Unhandled Promise Rejection",
          reason: event.reason,
        });
  
        showFallbackMessage();
      }
    );
  })();