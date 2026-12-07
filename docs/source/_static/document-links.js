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
