export function formatCollectionTitle(fallback, ...titles) {
    for (const title of titles) {
        if (typeof title !== 'string' || !title.trim()) continue;
        const label = title.trim();
        if (!/^[a-z0-9]+(?:[-_][a-z0-9]+)+$/.test(label)) return label;
    }
    return fallback.replace(/\bSvg\b/g, "SVG");
}
