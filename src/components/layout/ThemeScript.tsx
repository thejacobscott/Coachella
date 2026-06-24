/**
 * Inline, render-blocking script that applies the saved theme before paint,
 * preventing a flash. Night mode is the default vibe; "day" is the light theme.
 */
export function ThemeScript() {
  const code = `
    (function () {
      try {
        var t = localStorage.getItem("oasis-theme");
        if (t === "day") document.documentElement.classList.add("day");
      } catch (e) {}
    })();
  `;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
