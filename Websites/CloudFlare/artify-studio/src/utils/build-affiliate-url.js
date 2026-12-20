import { CREATIVE_FABRICA_REF_ID, PIXELBUDDHA_REF_ID } from "./creative-fabrica-config.js";

/**
 * Генерирует партнерскую ссылку с глубокой аналитикой:
 * - Creative Fabrica: https://www.creativefabrica.com/product/${slug}/ref/15561914/?campaign=artifystudio-[category]-[campaign]
 * - Pixelbuddha: https://pixelbuddha.net/.../?ref=7pXk1&campaign=artifystudio-[category]-[campaign]
 * 
 * @param {string} canonicalOrSlug - Ссылка товара или слаг
 * @param {string} campaign - Название подборки (например "bubble-fonts")
 * @param {string} category - Категория (например "fonts", "procreate", "svg")
 * @param {string} partnerOrRefId - Название партнера ("pixelbuddha", "creativefabrica") или кастомный refId
 */
export function buildAffiliateUrl(canonicalOrSlug, campaign = "", category = "", partnerOrRefId = "") {
    if (!canonicalOrSlug) return "";

    let raw = canonicalOrSlug.trim();
    const isPb = partnerOrRefId === "pixelbuddha" || raw.includes("pixelbuddha.net");

    // Формируем полный тэг кампании
    let fullCampaign = "";
    if (category && campaign) {
        fullCampaign = `${category}-${campaign}`;
    } else {
        fullCampaign = campaign || category;
    }

    let cleanCampaign = "";
    if (fullCampaign) {
        cleanCampaign = fullCampaign.trim();
        // Приклеиваем префикс artifystudio-
        if (!cleanCampaign.toLowerCase().startsWith("artifystudio-")) {
            cleanCampaign = `artifystudio-${cleanCampaign}`;
        }
    }

    // Если это Pixelbuddha
    if (isPb) {
        let baseUrl = raw;
        if (!baseUrl.startsWith("http")) {
            baseUrl = `https://pixelbuddha.net/${category || "all"}/${baseUrl}`;
        }
        try {
            const u = new URL(baseUrl);
            const pbRef = (partnerOrRefId && partnerOrRefId !== "pixelbuddha" && !partnerOrRefId.startsWith("http")) 
                ? partnerOrRefId 
                : PIXELBUDDHA_REF_ID;
            u.searchParams.set("ref", pbRef);
            if (cleanCampaign) {
                u.searchParams.set("campaign", cleanCampaign);
            }
            return u.toString();
        } catch {
            return `${baseUrl}?ref=${PIXELBUDDHA_REF_ID}`;
        }
    }

    // Creative Fabrica (по умолчанию)
    let baseUrl = raw;
    if (!baseUrl.startsWith("http")) {
        baseUrl = `https://www.creativefabrica.com/product/${baseUrl}/`;
    }

    baseUrl = baseUrl.split("?")[0];
    baseUrl = baseUrl.replace(/\/ref\/\d+\/?$/i, "");
    if (!baseUrl.endsWith("/")) {
        baseUrl += "/";
    }

    const cfRef = (partnerOrRefId && partnerOrRefId !== "creativefabrica" && !partnerOrRefId.startsWith("http")) 
        ? partnerOrRefId 
        : CREATIVE_FABRICA_REF_ID;

    let affiliateUrl = `${baseUrl}ref/${cfRef}/`;

    if (cleanCampaign) {
        affiliateUrl += `?campaign=${encodeURIComponent(cleanCampaign)}`;
    }

    return affiliateUrl;
}
