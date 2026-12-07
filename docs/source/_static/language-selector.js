for (const selector of document.querySelectorAll(".tinto-language-selector")) {
    const summary = selector.querySelector("summary");

    selector.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && selector.open) {
            event.preventDefault();
            selector.open = false;
            summary.focus();
        }
    });

    selector.addEventListener("click", (event) => {
        if (event.target.closest("a[hreflang]")) {
            selector.open = false;
        }
    });
}
