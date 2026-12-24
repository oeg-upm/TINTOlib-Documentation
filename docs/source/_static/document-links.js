(() => {
    const selector = "a[href]";
    const description = "tinto-new-tab-description";
    const site = "tintolib.readthedocs.io";

    function configure(anchor) {
        const labels = (anchor.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
        const hadNotice = labels.includes(description);
        const control = anchor.matches("[download], [role='button'], [role='tab']");
        const href = anchor.getAttribute("href").trim();
        let destination;
        try {
            destination = new URL(href, document.baseURI);
        } catch {
            return;
        }

        const web = ["http:", "https:"].includes(destination.protocol);
        const external = !control && web && /^(https?:)?\/\//i.test(href) &&
            destination.origin !== window.location.origin && destination.hostname !== site;

        if (external) {
            anchor.target = "_blank";
            anchor.relList.add("noopener", "noreferrer");
            if (!hadNotice && document.getElementById(description)) {
                anchor.setAttribute("aria-describedby", [...labels, description].join(" "));
            }
            return;
        }

        const internalNavigation = !control && href && (web || destination.protocol === "file:");
        if ((hadNotice || internalNavigation) && anchor.target === "_blank") {
            anchor.removeAttribute("target");
        }
        if (hadNotice) {
            const remaining = labels.filter((label) => label !== description);
            if (remaining.length) anchor.setAttribute("aria-describedby", remaining.join(" "));
            else anchor.removeAttribute("aria-describedby");
        }
    }

    function scan(root) {
        if (root instanceof HTMLAnchorElement && root.matches(selector)) configure(root);
        if (root.querySelectorAll) root.querySelectorAll(selector).forEach(configure);
    }

    scan(document);
    // Observe search results and href changes, not the attributes written by this script.
    new MutationObserver((records) => {
        for (const record of records) {
            if (record.type === "attributes") scan(record.target);
            else record.addedNodes.forEach(scan);
        }
    }).observe(document.body, {
        subtree: true, childList: true, attributes: true, attributeFilter: ["href"],
    });
})();

(() => {
    const tables = "table:is(.api-page, .api-purpose, .api-members, .io-guide, .wide-reference, .api-compat)";

    // Offer line breaks inside long names. The text and what is copied stay the same.
    function breakNames(element) {
        const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        for (const node of nodes) {
            const parts = node.data.replace(/([A-Za-z0-9][_(]|[A-Za-z][.])(?=[A-Za-z])/g, "$1\u0000").split("\u0000");
            if (parts.length < 2) continue;
            const fragment = document.createDocumentFragment();
            parts.forEach((part, index) => {
                if (index) fragment.append(document.createElement("wbr"));
                fragment.append(part);
            });
            node.replaceWith(fragment);
        }
    }

    document.querySelectorAll(`article ${tables} code, article table.api-compat thead a`).forEach((element) => {
        if (!element.querySelector("code")) breakNames(element);
    });

    // Read the meaning of each symbol instead of its shape.
    document.querySelectorAll("article table.api-compat abbr[title]").forEach((symbol) => {
        symbol.setAttribute("role", "img");
        symbol.setAttribute("aria-label", symbol.title);
    });

    // Let the keyboard scroll the tables that do not fit.
    const wrappers = document.querySelectorAll("article .table-wrapper");
    function markScrollable() {
        wrappers.forEach((wrapper) => {
            if (wrapper.scrollWidth > wrapper.clientWidth + 1) wrapper.tabIndex = 0;
            else wrapper.removeAttribute("tabindex");
        });
    }
    markScrollable();
    window.addEventListener("resize", markScrollable);
})();
