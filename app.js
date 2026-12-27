(() => {
  const fileInput = document.getElementById("file-input");
  const fileCount = document.getElementById("file-count");
  const qualityEl = document.getElementById("quality");
  const qVal = document.getElementById("q-val");
  const formatEl = document.getElementById("format");
  const compressBtn = document.getElementById("compress-btn");
  const statsEl = document.getElementById("stats");
  const listEl = document.getElementById("list");

  let selectedFiles = [];

  qualityEl.addEventListener("input", () => {
    qVal.textContent = `${qualityEl.value}%`;
  });

  fileInput.addEventListener("change", (e) => {
    selectedFiles = [...e.target.files];
    fileCount.textContent = `${selectedFiles.length} image(s) ready`;
    compressBtn.disabled = selectedFiles.length === 0;
  });

  compressBtn.addEventListener("click", async () => {
    if (!selectedFiles.length) return;
    compressBtn.disabled = true;
    listEl.innerHTML = "";
    let totalIn = 0;
    let totalOut = 0;
    const q = Number(qualityEl.value) / 100;
    const mime = formatEl.value;
    const ext = mime === "image/webp" ? "webp" : "jpg";

    for (const file of selectedFiles) {
      totalIn += file.size;
      const blob = await compressImage(file, mime, q);
      totalOut += blob.size;
      const saved = (((file.size - blob.size) / file.size) * 100).toFixed(1);
      const url = URL.createObjectURL(blob);

      const row = document.createElement("div");
      row.className = "item";
      row.innerHTML = `
        <div>
          <div class="item-name">${escapeHtml(file.name)}</div>
          <div class="item-meta">${fmtBytes(file.size)} &rarr; ${fmtBytes(blob.size)} (<strong>-${saved}%</strong>)</div>
        </div>
        <a class="dl-btn" href="${url}" download="${escapeHtml(file.name.replace(/\.[^.]+$/, ""))}.${ext}">Download</a>
      `;
      listEl.appendChild(row);
    }

    const totalSaved = totalIn ? (((totalIn - totalOut) / totalIn) * 100).toFixed(1) : "0";
    statsEl.innerHTML = `
      <div class="stat"><span class="v">${fmtBytes(totalIn)}</span><span class="l">Original Size</span></div>
      <div class="stat"><span class="v">${fmtBytes(totalOut)}</span><span class="l">Compressed Size</span></div>
      <div class="stat"><span class="v">-${totalSaved}%</span><span class="l">Space Saved</span></div>
    `;
    compressBtn.disabled = false;
  });

  function compressImage(file, mime, quality) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d").drawImage(img, 0, 0);
        canvas.toBlob((blob) => resolve(blob || file), mime, quality);
      };
      img.src = URL.createObjectURL(file);
    });
  }

  function fmtBytes(b) {
    if (b < 1024) return `${b} B`;
    if (b < 1048576) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / 1048576).toFixed(2)} MB`;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
})();
