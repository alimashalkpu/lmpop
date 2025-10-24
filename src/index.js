(function (global) {
  var toastContainer;

  // --- ADDED ---
  var MAX_TOAST_LIFETIME = 30000; // 30s hard cap

  function clearAllToasts() {
    // ADDED
    if (toastContainer) {
      [...toastContainer.children].forEach((toast) => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-20px)";
        const remove = () => {
          if (toast && toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        };
        toast.addEventListener("transitionend", remove, { once: true });
        setTimeout(remove, 600); // fallback
      });
    }
  }
  // Hook into history navigation --- ADDED
  ["pushState", "replaceState"].forEach((fn) => {
    const orig = history[fn];
    history[fn] = function (...args) {
      clearAllToasts();
      return orig.apply(this, args);
    };
  });
  window.addEventListener("popstate", clearAllToasts);
  // --- END ADDED ---

  function sanitizeHTML(input) {
    const temp = document.createElement("div");
    temp.innerHTML = input;

    // Remove dangerous tags
    const forbiddenTags = [
      "script",
      "iframe",
      "object",
      "embed",
      "link",
      "meta",
      "style",
    ];
    forbiddenTags.forEach((tag) => {
      const elements = temp.getElementsByTagName(tag);
      while (elements[0]) elements[0].remove();
    });

    // Remove dangerous attributes
    const allElements = temp.getElementsByTagName("*");
    for (let el of allElements) {
      [...el.attributes].forEach((attr) => {
        if (
          attr.name.startsWith("on") ||
          attr.name === "style" ||
          attr.name === "srcdoc"
        ) {
          el.removeAttribute(attr.name);
        }
      });
    }

    return temp.innerHTML;
  }

  function createToastContainer() {
    if (!toastContainer) {
      toastContainer = document.createElement("div");
      toastContainer.id = "lmpop-toast-container";
      toastContainer.style.position = "fixed";
      toastContainer.style.top = "20px";
      toastContainer.style.right = "20px";
      toastContainer.style.zIndex = 9999;
      toastContainer.style.display = "flex";
      toastContainer.style.flexDirection = "column";
      toastContainer.style.gap = "10px";
      document.body.appendChild(toastContainer);
    }
  }

  function message(type, msg, duration) {
    type = type || "info";
    duration = duration || 3000;
    createToastContainer();

    var toast = document.createElement("div");
    toast.textContent = msg;
    toast.style.padding = "10px 15px";
    toast.style.borderRadius = "5px";
    toast.style.color = "#fff";
    toast.style.minWidth = "150px";
    toast.style.boxShadow = "0 2px 6px rgba(0,0,0,0.2)";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-20px)";
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";

    switch (type) {
      case "success":
        toast.style.backgroundColor = "#4CAF50";
        break;
      case "error":
        toast.style.backgroundColor = "#f44336";
        break;
      case "warning":
        toast.style.backgroundColor = "#ff9800";
        break;
      default:
        toast.style.backgroundColor = "#2196F3";
    }

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "1";
      toast.style.transform = "translateY(0)";
    }, 10);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(-20px)";
      toast.addEventListener("transitionend", function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      });
    }, duration);
  }

  function alert(type, msg) {
    return new Promise((resolve) => {
      createDialog(msg, ["OK"], type, resolve);
    });
  }

  function confirm(type, msg, callback, options = {}) {
    var needCode = options.needCode || false;
    var codeLength = Math.min(options.codeLength || 2, 4);
    var buttons = options.buttons || ["No", "Yes"];

    if (typeof callback === "function") {
      createConfirmDialog(msg, type, needCode, codeLength, buttons, callback);
    } else {
      return new Promise((resolve) => {
        createConfirmDialog(msg, type, needCode, codeLength, buttons, resolve);
      });
    }
  }

  function createDialog(msg, buttons, type, resolve) {
    type = type || "info";
    var overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.backgroundColor = "rgba(0,0,0,0.5)";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.zIndex = 10000;
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.3s ease";

    var box = document.createElement("div");
    box.style.background = "#fff";
    box.style.padding = "20px";
    box.style.borderRadius = "6px";
    box.style.minWidth = "250px";
    box.style.textAlign = "center";
    box.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
    box.style.borderTop = "5px solid";
    box.style.opacity = "0";
    box.style.transform = "translateY(-20px)";
    box.style.transition = "opacity 0.3s ease, transform 0.3s ease";

    switch (type) {
      case "success":
        box.style.borderTopColor = "#4CAF50";
        break;
      case "error":
        box.style.borderTopColor = "#f44336";
        break;
      case "warning":
        box.style.borderTopColor = "#ff9800";
        break;
      default:
        box.style.borderTopColor = "#2196F3";
    }

    var msgDiv = document.createElement("div");
    msgDiv.innerHTML = sanitizeHTML(msg);
    msgDiv.style.marginBottom = "15px";
    box.appendChild(msgDiv);

    var btnContainer = document.createElement("div");
    btnContainer.style.display = "flex";
    btnContainer.style.justifyContent = "center";
    btnContainer.style.gap = "10px";

    buttons.forEach(function (btnText, index) {
      var btn = document.createElement("button");
      btn.textContent = btnText;
      btn.style.background =
        index === buttons.length - 1 ? "#4CAF50" : "#f44336";
      btn.style.color = "#fff";
      btn.style.border = "none";
      btn.style.padding = "5px 12px";
      btn.style.borderRadius = "4px";
      btn.style.cursor = "pointer";

      btn.addEventListener("click", function () {
        box.style.opacity = "0";
        box.style.transform = "translateY(-20px)";
        overlay.style.opacity = "0";
        box.addEventListener("transitionend", () => {
          overlay.remove();
          // Explicit boolean: last button is confirm (true), others are cancel (false)
          resolve(index === buttons.length - 1);
        });
      });

      btnContainer.appendChild(btn);
    });

    box.appendChild(btnContainer);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    setTimeout(() => {
      overlay.style.opacity = "1";
      box.style.opacity = "1";
      box.style.transform = "translateY(0)";
    }, 10);
  }

  function createConfirmDialog(
    msg,
    type,
    needCode,
    codeLength,
    buttons,
    resolve
  ) {
    type = type || "info";

    var overlay = document.createElement("div");
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100%";
    overlay.style.height = "100%";
    overlay.style.backgroundColor = "rgba(0,0,0,0.5)";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.zIndex = 10000;
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.3s ease";

    var box = document.createElement("div");
    box.style.background = "#fff";
    box.style.padding = "20px";
    box.style.borderRadius = "6px";
    box.style.minWidth = "300px";
    box.style.textAlign = "center";
    box.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
    box.style.borderTop = "5px solid";
    box.style.opacity = "0";
    box.style.transform = "translateY(-20px)";
    box.style.transition = "opacity 0.3s ease, transform 0.3s ease";

    switch (type) {
      case "success":
        box.style.borderTopColor = "#4CAF50";
        break;
      case "error":
        box.style.borderTopColor = "#f44336";
        break;
      case "warning":
        box.style.borderTopColor = "#ff9800";
        break;
      default:
        box.style.borderTopColor = "#2196F3";
    }

    var msgDiv = document.createElement("div");
    msgDiv.innerHTML = sanitizeHTML(msg); // use innerHTML
    msgDiv.style.marginBottom = "15px";
    box.appendChild(msgDiv);

    if (!needCode) {
      var btnContainer = document.createElement("div");
      btnContainer.style.display = "flex";
      btnContainer.style.justifyContent = "center";
      btnContainer.style.gap = "10px";

      buttons.forEach(function (btnText, index) {
        var btn = document.createElement("button");
        btn.textContent = btnText;
        btn.style.background =
          index === buttons.length - 1 ? "#4CAF50" : "#f44336";
        btn.style.color = "#fff";
        btn.style.border = "none";
        btn.style.padding = "5px 12px";
        btn.style.borderRadius = "4px";
        btn.style.cursor = "pointer";

        btn.addEventListener("click", function () {
          box.style.opacity = "0";
          box.style.transform = "translateY(-20px)";
          overlay.style.opacity = "0";
          box.addEventListener("transitionend", () => {
            overlay.remove();
            resolve(index === buttons.length - 1);
          });
        });

        btnContainer.appendChild(btn);
      });

      box.appendChild(btnContainer);
    } else {
      // --- CODE CONFIRMATION ---
      var code = Math.random()
        .toString(36)
        .substring(2, 2 + codeLength)
        .toUpperCase();

      var title = document.createElement("h3");
      title.textContent = "Type the code to confirm";
      title.style.marginBottom = "10px";
      box.appendChild(title);

      var codeMsg = document.createElement("div");
      codeMsg.innerHTML =
        "Please type <strong>" + code + "</strong> to continue.";
      codeMsg.style.marginBottom = "10px";
      box.appendChild(codeMsg);

      var input = document.createElement("input");
      input.type = "text";
      input.maxLength = codeLength;
      input.style.padding = "5px";
      input.style.textAlign = "center";
      box.appendChild(input);

      var errorMsg = document.createElement("div");
      errorMsg.style.color = "red";
      errorMsg.style.fontSize = "12px";
      errorMsg.style.marginTop = "5px";
      box.appendChild(errorMsg);

      var btns = document.createElement("div");
      btns.style.display = "flex";
      btns.style.justifyContent = "center";
      btns.style.gap = "10px";
      btns.style.marginTop = "10px";

      var cancelBtn = document.createElement("button");
      cancelBtn.textContent = buttons[0] || "No";
      cancelBtn.style.background = "#f44336";
      cancelBtn.style.color = "#fff";
      cancelBtn.style.border = "none";
      cancelBtn.style.padding = "5px 12px";
      cancelBtn.style.borderRadius = "4px";
      cancelBtn.style.cursor = "pointer";

      cancelBtn.addEventListener("click", function () {
        box.style.opacity = "0";
        box.style.transform = "translateY(-20px)";
        overlay.style.opacity = "0";
        box.addEventListener("transitionend", () => {
          overlay.remove();
          resolve(false);
        });
      });

      var confirmBtn = document.createElement("button");
      confirmBtn.textContent = buttons[1] || "Yes";
      confirmBtn.style.background = "#4CAF50";
      confirmBtn.style.color = "#fff";
      confirmBtn.style.border = "none";
      confirmBtn.style.padding = "5px 12px";
      confirmBtn.style.borderRadius = "4px";
      confirmBtn.style.cursor = "pointer";

      confirmBtn.addEventListener("click", function () {
        if (input.value.toUpperCase() === code) {
          box.style.opacity = "0";
          box.style.transform = "translateY(-20px)";
          overlay.style.opacity = "0";
          box.addEventListener("transitionend", () => {
            overlay.remove();
            resolve(true);
          });
        } else {
          errorMsg.textContent = "The code you entered is incorrect.";
        }
      });

      btns.appendChild(cancelBtn);
      btns.appendChild(confirmBtn);
      box.appendChild(btns);
    }

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    setTimeout(() => {
      overlay.style.opacity = "1";
      box.style.opacity = "1";
      box.style.transform = "translateY(0)";
    }, 10);
  }

  global.lmPop = {
    message: message,
    alert: alert,
    confirm: confirm,
  };
})(window);
