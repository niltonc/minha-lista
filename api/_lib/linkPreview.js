/**
 * Lê nome, foto e valor de uma página de produto.
 *
 * O navegador não pode buscar páginas de outras lojas (CORS), então esta parte
 * roda no servidor. Ela usa os dados que as próprias lojas publicam para
 * compartilhamento: JSON-LD de produto (schema.org) e metatags Open Graph.
 */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
export class LinkPreviewError extends Error {
    status;
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}
const MAX_BYTES = 3_000_000;
const TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;
const USER_AGENT = 'Mozilla/5.0 (compatible; LinkPreviewBot/1.0)';
/* ---------- Proteção: só endereços públicos ---------- */
function isPrivateAddress(ip) {
    const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
    if (mapped)
        return isPrivateAddress(mapped[1]);
    if (isIP(ip) === 4) {
        const [a, b] = ip.split('.').map(Number);
        return (a === 0 ||
            a === 10 ||
            a === 127 ||
            (a === 100 && b >= 64 && b <= 127) ||
            (a === 169 && b === 254) ||
            (a === 172 && b >= 16 && b <= 31) ||
            (a === 192 && b === 168) ||
            a >= 224);
    }
    const v6 = ip.toLowerCase();
    return v6 === '::' || v6 === '::1' || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6);
}
/** Impede que o endpoint seja usado para alcançar a rede interna. */
async function assertPublicUrl(url) {
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new LinkPreviewError(400, 'O link precisa começar com http:// ou https://.');
    }
    const host = url.hostname.replace(/^\[|\]$/g, '');
    let addresses;
    if (isIP(host)) {
        addresses = [host];
    }
    else {
        try {
            addresses = (await lookup(host, { all: true })).map((a) => a.address);
        }
        catch {
            throw new LinkPreviewError(400, 'Não encontramos este site. Confira o link.');
        }
    }
    if (addresses.length === 0 || addresses.some(isPrivateAddress)) {
        throw new LinkPreviewError(400, 'Este endereço não pode ser consultado.');
    }
}
/* ---------- Download da página ---------- */
async function readLimited(res) {
    const reader = res.body?.getReader();
    if (!reader)
        return new Uint8Array();
    const chunks = [];
    let total = 0;
    while (total < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done)
            break;
        chunks.push(value);
        total += value.length;
    }
    await reader.cancel().catch(() => { });
    const out = new Uint8Array(Math.min(total, MAX_BYTES));
    let offset = 0;
    for (const chunk of chunks) {
        const slice = chunk.subarray(0, out.length - offset);
        out.set(slice, offset);
        offset += slice.length;
        if (offset >= out.length)
            break;
    }
    return out;
}
function decodeBody(bytes, contentType) {
    const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4096));
    const charset = /charset=["']?([\w-]+)/i.exec(contentType)?.[1] ??
        /<meta[^>]+charset=["']?([\w-]+)/i.exec(head)?.[1] ??
        'utf-8';
    try {
        return new TextDecoder(charset).decode(bytes);
    }
    catch {
        return new TextDecoder('utf-8').decode(bytes);
    }
}
async function fetchHtml(start) {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    let current = start;
    // Segue redirecionamentos à mão para validar cada endereço do caminho.
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
        await assertPublicUrl(current);
        let res;
        try {
            res = await fetch(current, {
                redirect: 'manual',
                signal,
                headers: {
                    'User-Agent': USER_AGENT,
                    Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
                    'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.5',
                },
            });
        }
        catch (err) {
            const timedOut = err instanceof Error && err.name === 'TimeoutError';
            throw new LinkPreviewError(504, timedOut ? 'A loja demorou demais para responder.' : 'Não conseguimos abrir este link.');
        }
        if (res.status >= 300 && res.status < 400) {
            const location = res.headers.get('location');
            await res.body?.cancel().catch(() => { });
            if (!location)
                break;
            current = new URL(location, current);
            continue;
        }
        if (!res.ok) {
            await res.body?.cancel().catch(() => { });
            throw new LinkPreviewError(502, `A loja recusou a consulta (erro ${res.status}).`);
        }
        const contentType = res.headers.get('content-type') ?? '';
        if (!/html|xml/i.test(contentType)) {
            await res.body?.cancel().catch(() => { });
            throw new LinkPreviewError(415, 'Este link não leva a uma página de produto.');
        }
        return { html: decodeBody(await readLimited(res), contentType), finalUrl: current };
    }
    throw new LinkPreviewError(502, 'O link redireciona vezes demais.');
}
/* ---------- Leitura do HTML ---------- */
const ENTITIES = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
    aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
    Aacute: 'Á', Eacute: 'É', Iacute: 'Í', Oacute: 'Ó', Uacute: 'Ú',
    acirc: 'â', ecirc: 'ê', ocirc: 'ô', Acirc: 'Â', Ecirc: 'Ê', Ocirc: 'Ô',
    atilde: 'ã', otilde: 'õ', Atilde: 'Ã', Otilde: 'Õ',
    agrave: 'à', Agrave: 'À', ccedil: 'ç', Ccedil: 'Ç', uuml: 'ü',
    ordm: 'º', ordf: 'ª', deg: '°', ndash: '–', mdash: '—',
};
function decodeEntities(text) {
    return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code) => {
        if (code[0] === '#') {
            const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
            return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : whole;
        }
        return ENTITIES[code] ?? whole;
    });
}
const clean = (text) => decodeEntities(text).replace(/\s+/g, ' ').trim();
function attributes(tag) {
    const attrs = {};
    const re = /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
    let m;
    while ((m = re.exec(tag)))
        attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? '';
    return attrs;
}
/** Metatags indexadas por property / name / itemprop (a primeira ocorrência vence). */
function readMeta(html) {
    const meta = new Map();
    for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
        const a = attributes(tag);
        const key = (a.property ?? a.name ?? a.itemprop)?.toLowerCase();
        if (key && a.content && !meta.has(key))
            meta.set(key, a.content);
    }
    return meta;
}
function readJsonLd(html) {
    const blocks = [];
    const re = /<script\b[^>]*type\s*=\s*["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi;
    let m;
    while ((m = re.exec(html))) {
        try {
            blocks.push(JSON.parse(m[1].trim()));
        }
        catch {
            // JSON-LD malformado: ignora o bloco.
        }
    }
    return blocks;
}
const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
function findProduct(node, depth = 0) {
    if (depth > 6)
        return undefined;
    if (Array.isArray(node)) {
        for (const item of node) {
            const found = findProduct(item, depth + 1);
            if (found)
                return found;
        }
        return undefined;
    }
    if (!isObject(node))
        return undefined;
    const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
    if (types.some((t) => typeof t === 'string' && /(^|\/)(Product|ProductGroup|IndividualProduct|Book)$/i.test(t))) {
        return node;
    }
    for (const key of ['@graph', 'mainEntity', 'mainEntityOfPage']) {
        const found = findProduct(node[key], depth + 1);
        if (found)
            return found;
    }
    return undefined;
}
/** Aceita 189.9, "189.90", "189,90", "1.234,56", "1,234.56" e "R$ 1.299". */
export function parseAmount(raw) {
    let n;
    if (typeof raw === 'number') {
        n = raw;
    }
    else if (typeof raw === 'string') {
        let s = raw.replace(/[^\d.,]/g, '');
        if (!s)
            return undefined;
        const comma = s.lastIndexOf(',');
        const dot = s.lastIndexOf('.');
        if (comma > -1 && dot > -1) {
            s = comma > dot ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
        }
        else if (comma > -1) {
            s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
        }
        else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
            s = s.replace(/\./g, '');
        }
        n = Number(s);
    }
    else {
        return undefined;
    }
    return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : undefined;
}
const text = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
function offerPrice(offers, depth = 0) {
    if (depth > 3)
        return {};
    for (const offer of Array.isArray(offers) ? offers : [offers]) {
        if (!isObject(offer))
            continue;
        const spec = Array.isArray(offer.priceSpecification) ? offer.priceSpecification[0] : offer.priceSpecification;
        const specObj = isObject(spec) ? spec : {};
        const price = parseAmount(offer.price) ?? parseAmount(offer.lowPrice) ?? parseAmount(specObj.price);
        if (price)
            return { price, currency: text(offer.priceCurrency) ?? text(specObj.priceCurrency) };
        const nested = offerPrice(offer.offers, depth + 1);
        if (nested.price)
            return nested;
    }
    return {};
}
function imageFrom(value, depth = 0) {
    if (depth > 3)
        return undefined;
    if (typeof value === 'string')
        return text(value);
    if (Array.isArray(value)) {
        for (const item of value) {
            const found = imageFrom(item, depth + 1);
            if (found)
                return found;
        }
        return undefined;
    }
    if (isObject(value))
        return imageFrom(value.url ?? value.contentUrl, depth + 1);
    return undefined;
}
/** Tira o nome da loja do fim do título: "Liquidificador | Loja X" → "Liquidificador". */
function stripSiteSuffix(title, site, host) {
    if (host) {
        // "Produto : loja.com.br: Categoria" → "Produto"
        const domain = host.replace(/^www\./, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        title = title.replace(new RegExp(`\\s*[:|\\-–—]\\s*(?:www\\.)?${domain}\\b.*$`, 'i'), '').trim();
    }
    if (!site)
        return title;
    const lower = title.toLowerCase();
    for (const sep of [' | ', ' - ', ' – ', ' — ', ': ']) {
        const suffix = sep + site.toLowerCase();
        if (lower.endsWith(suffix))
            return title.slice(0, -suffix.length).trim();
    }
    return title;
}
/**
 * Marcações de página de produto que não seguem schema.org nem Open Graph.
 * Hoje cobre a Amazon, que não publica nenhum dos dois na página do produto.
 */
/** Preço dentro de um bloco "a-price" da Amazon: <whole>48</whole><fraction>55</fraction>. */
function amazonPrice(block) {
    const parts = /a-price-whole[^>]*>\s*([\d.]+)[\s\S]{0,160}?a-price-fraction[^>]*>\s*(\d{2})/i.exec(block);
    if (parts)
        return parseAmount(Number(`${parts[1].replace(/\./g, '')}.${parts[2]}`));
    // O texto para leitores de tela às vezes vem sem a vírgula ("R$4855"); só vale com centavos.
    const spoken = /class=["']a-offscreen["'][^>]*>\s*R\$\s*([\d.]+,\d{2})/i.exec(decodeEntities(block));
    return parseAmount(spoken?.[1]);
}
function readPageHooks(html, pageUrl) {
    const hooks = {};
    const title = /id=["']productTitle["'][^>]*>([^<]+)</i.exec(html)?.[1];
    if (title?.trim())
        hooks.name = clean(title);
    const image = /data-old-hires=["'](https?:[^"']+)["']/i.exec(html)?.[1];
    if (image)
        hooks.imageUrl = image;
    // 1) Bloco do preço principal. A página também lista preços de outros
    //    produtos, por isso a busca fica restrita a ele.
    let price;
    const core = /id=["']corePrice(?:Display_desktop)?_feature_div["']/i.exec(html);
    if (core)
        price = amazonPrice(html.slice(core.index, core.index + 6000));
    // 2) Sem oferta em destaque ("Ver todas as opções de compra"), o valor só
    //    aparece num cartão do próprio produto, identificado pelo código (ASIN).
    if (!price) {
        const asin = /\/(?:dp|gp\/product|gp\/aw\/d)\/([A-Z0-9]{10})(?=[/?]|$)/.exec(pageUrl.pathname)?.[1];
        if (asin) {
            const marker = `amzn1.asin.${asin}`;
            for (let at = html.indexOf(marker); at !== -1 && !price; at = html.indexOf(marker, at + 1)) {
                let card = html.slice(at + marker.length, at + 8000);
                const nextCard = card.indexOf('amzn1.asin.');
                if (nextCard !== -1)
                    card = card.slice(0, nextCard);
                price = amazonPrice(card);
            }
        }
    }
    if (price) {
        hooks.price = price;
        hooks.currency = 'BRL';
    }
    return hooks;
}
/** "Amazon" como título de uma página da amazon.com.br não diz nada sobre o produto. */
function isGenericTitle(title, pageUrl, siteName) {
    const t = title.toLowerCase();
    if (siteName && t === siteName.toLowerCase())
        return true;
    return pageUrl.hostname.toLowerCase().split('.').includes(t.replace(/\s+/g, ''));
}
export function parseProductPage(html, pageUrl) {
    const meta = readMeta(html);
    const product = findProduct(readJsonLd(html));
    const firstMeta = (...keys) => {
        for (const key of keys) {
            const value = meta.get(key);
            if (value?.trim())
                return value.trim();
        }
        return undefined;
    };
    const hooks = readPageHooks(html, pageUrl);
    const siteName = firstMeta('og:site_name', 'og:sitename');
    const site = siteName ? clean(siteName) : pageUrl.hostname.replace(/^www\./, '');
    // Nome
    let name = text(product?.name) ?? hooks.name;
    if (!name) {
        const cleanSite = siteName ? clean(siteName) : undefined;
        const candidates = [
            firstMeta('og:title'),
            firstMeta('twitter:title'),
            /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1],
        ];
        for (const candidate of candidates) {
            const title = candidate ? stripSiteSuffix(clean(candidate), cleanSite, pageUrl.hostname) : '';
            if (title && !isGenericTitle(title, pageUrl, cleanSite)) {
                name = title;
                break;
            }
        }
    }
    if (name) {
        name = stripSiteSuffix(clean(name), siteName ? clean(siteName) : undefined, pageUrl.hostname).slice(0, 120).trim();
    }
    // Foto
    let imageUrl = imageFrom(product?.image) ??
        hooks.imageUrl ??
        firstMeta('og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src');
    if (imageUrl) {
        try {
            const resolved = new URL(decodeEntities(imageUrl), pageUrl);
            imageUrl = /^https?:$/.test(resolved.protocol) ? resolved.href : undefined;
        }
        catch {
            imageUrl = undefined;
        }
    }
    // Valor
    let { price, currency } = offerPrice(product?.offers);
    if (!price && hooks.price) {
        price = hooks.price;
        currency = hooks.currency;
    }
    if (!price) {
        price = parseAmount(firstMeta('product:price:amount', 'og:price:amount', 'product:sale_price:amount', 'price'));
        if (!price) {
            // <span itemprop="price" content="189.90">
            const micro = /itemprop=["']price["'][^>]*\bcontent=["']([^"']+)["']/i.exec(html) ??
                /\bcontent=["']([^"']+)["'][^>]*itemprop=["']price["']/i.exec(html);
            price = parseAmount(micro?.[1]);
        }
        if (!price && /pre[çc]o|price/i.test(firstMeta('twitter:label1') ?? '')) {
            price = parseAmount(firstMeta('twitter:data1'));
        }
        currency = firstMeta('product:price:currency', 'og:price:currency', 'pricecurrency');
    }
    return {
        name: name || undefined,
        imageUrl,
        price,
        currency: currency?.toUpperCase(),
        site,
    };
}
export async function fetchLinkPreview(rawUrl) {
    let url;
    try {
        url = new URL(rawUrl.trim());
    }
    catch {
        throw new LinkPreviewError(400, 'Este link não parece válido.');
    }
    const { html, finalUrl } = await fetchHtml(url);
    const preview = parseProductPage(html, finalUrl);
    if (!preview.name && !preview.imageUrl && !preview.price) {
        throw new LinkPreviewError(422, 'Não encontramos dados de produto nesta página.');
    }
    return preview;
}
