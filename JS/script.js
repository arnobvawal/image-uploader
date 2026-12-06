const dropzone = document.getElementById("dropzone");
      const fileInput = document.getElementById("fileInput");
      const uploading = document.getElementById("uploading");
      const progressBar = document.getElementById("progressBar");
      const progressTrack = document.querySelector(".progress-track");
      const result = document.getElementById("result");
      const preview = document.getElementById("preview");
      const error = document.getElementById("error");
      const themeButton = document.querySelector(".theme-button");
      const themeIcon = themeButton.querySelector("img");
      let objectUrl = "";
      let currentFile = null;

      const setDarkMode = (dark) => {
        document.body.classList.toggle("dark", dark);
        themeIcon.src = dark ? "resources/Sun_fill.svg" : "resources/Moon_fill.svg";
        themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
        localStorage.setItem("image-upload-theme", dark ? "dark" : "light");
      };

      setDarkMode(localStorage.getItem("image-upload-theme") === "dark");
      themeButton.addEventListener("click", () => setDarkMode(!document.body.classList.contains("dark")));

      dropzone.addEventListener("click", () => fileInput.click());
      dropzone.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          fileInput.click();
        }
      });
      fileInput.addEventListener("change", () => {
        if (fileInput.files[0]) handleFile(fileInput.files[0]);
      });

      ["dragenter", "dragover"].forEach((name) => {
        dropzone.addEventListener(name, (event) => {
          event.preventDefault();
          dropzone.classList.add("dragging");
        });
      });
      ["dragleave", "drop"].forEach((name) => {
        dropzone.addEventListener(name, (event) => {
          event.preventDefault();
          dropzone.classList.remove("dragging");
        });
      });
      dropzone.addEventListener("drop", (event) => {
        if (event.dataTransfer.files[0]) handleFile(event.dataTransfer.files[0]);
      });

      function handleFile(file) {
        error.hidden = true;
        const validTypes = ["image/jpeg", "image/png", "image/gif"];
        if (!validTypes.includes(file.type)) {
          showError("Please choose a JPG, PNG or GIF file.");
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          showError("The file must be 2MB or smaller.");
          return;
        }

        currentFile = file;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(file);

        dropzone.hidden = true;
        result.hidden = true;
        uploading.hidden = false;
        progressBar.style.width = "0%";
        progressTrack.setAttribute("aria-valuenow", "0");

        let progress = 0;
        const timer = setInterval(() => {
          progress = Math.min(100, progress + Math.floor(Math.random() * 13) + 7);
          progressBar.style.width = progress + "%";
          progressTrack.setAttribute("aria-valuenow", String(progress));
          if (progress >= 100) {
            clearInterval(timer);
            setTimeout(showResult, 180);
          }
        }, 120);
      }

      function showResult() {
        uploading.hidden = true;
        preview.src = objectUrl;
        result.hidden = false;
      }

      function showError(message) {
        error.textContent = message;
        error.hidden = false;
      }

      document.getElementById("downloadButton").addEventListener("click", () => {
        if (!objectUrl || !currentFile) return;
        const link = document.createElement("a");
        link.href = objectUrl;
        link.download = currentFile.name;
        document.body.appendChild(link);
        link.click();
        link.remove();
      });

      document.getElementById("shareButton").addEventListener("click", async () => {
        if (!currentFile) return;
        try {
          if (navigator.share && navigator.canShare?.({ files: [currentFile] })) {
            await navigator.share({ files: [currentFile], title: currentFile.name });
          } else {
            await navigator.clipboard.writeText(location.href);
            showError("Page link copied to clipboard.");
            error.style.color = "#3662e3";
          }
        } catch (err) {
          if (err.name !== "AbortError") showError("Could not share this image.");
        }
      });

      document.getElementById("closeButton").addEventListener("click", () => {
        fileInput.value = "";
        result.hidden = true;
        dropzone.hidden = false;
        error.hidden = true;
      });
