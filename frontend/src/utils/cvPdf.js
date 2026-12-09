/**
 * Open an HTML CV in a hidden iframe and trigger the browser print dialog.
 * Users can choose "Save as PDF" for a faithful export of the print styles.
 */
export function downloadCvAsPdf(htmlPath, suggestedTitle) {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("title", suggestedTitle || "CV");
    iframe.style.cssText =
      "position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none;";

    let settled = false;
    const cleanup = () => {
      window.setTimeout(() => {
        iframe.remove();
      }, 1500);
    };

    const fail = (error) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(error instanceof Error ? error : new Error(String(error)));
    };

    iframe.onload = () => {
      try {
        const win = iframe.contentWindow;
        const doc = iframe.contentDocument;
        if (!win || !doc) {
          fail(new Error("Could not load CV for printing"));
          return;
        }

        if (suggestedTitle) {
          doc.title = suggestedTitle;
        }

        const finish = () => {
          if (settled) return;
          settled = true;
          cleanup();
          resolve();
        };

        win.addEventListener("afterprint", finish, { once: true });
        window.setTimeout(finish, 60_000);

        win.focus();
        win.print();
      } catch (error) {
        fail(error);
      }
    };

    iframe.onerror = () => fail(new Error("Failed to load CV"));
    iframe.src = htmlPath;
    document.body.appendChild(iframe);
  });
}
