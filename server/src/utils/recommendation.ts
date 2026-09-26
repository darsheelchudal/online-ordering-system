import type {Product} from "../types/product.types.js";

const STOP_WORDS = new Set(["a", "an", "and", "for", "in", "of", "the", "to"]);
const SEARCH_SYNONYMS: Record<string, string[]> = {
    mobile: ["phone", "smartphone", "smartphones"],
    phone: ["mobile", "smartphone", "smartphones"],
    smartphone: ["mobile", "phone", "smartphones"],
    smartphones: ["mobile", "phone", "smartphone"],
    laptop: ["laptops", "notebook", "notebooks"],
    laptops: ["laptop", "notebook", "notebooks"],
    notebook: ["laptop", "laptops"],
    tablet: ["tablets", "ipad", "ipads"],
    tablets: ["tablet", "ipad", "ipads"],
    earbud: ["earbuds", "audio", "headphones"],
    earbuds: ["earbud", "audio", "headphones"],
    head: ["headphone", "headphones", "audio", "earbuds"],
    headphone: ["headphones", "audio", "earbuds"],
    headphones: ["headphone", "audio", "earbuds"],
};

const tokenize = (value: string): string[] => value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));

const expandQueryTokens = (tokens: string[]): string[] => [
    ...tokens,
    ...tokens.flatMap((token) => SEARCH_SYNONYMS[token] ?? []),
];

const buildTermFrequency = (tokens: string[]): Map<string, number> => {
    const frequency = new Map<string, number>();
    tokens.forEach((token) => frequency.set(token, (frequency.get(token) ?? 0) + 1));
    return frequency;
};

const cosineSimilarity = (left: Map<string, number>, right: Map<string, number>): number => {
    const terms = new Set([...left.keys(), ...right.keys()]);
    let dotProduct = 0;
    let leftMagnitude = 0;
    let rightMagnitude = 0;

    terms.forEach((term) => {
        const leftValue = left.get(term) ?? 0;
        const rightValue = right.get(term) ?? 0;
        dotProduct += leftValue * rightValue;
        leftMagnitude += leftValue ** 2;
        rightMagnitude += rightValue ** 2;
    });

    if (leftMagnitude === 0 || rightMagnitude === 0) {
        return 0;
    }

    return dotProduct / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
};

export const getSimilarProducts = (query: string, products: Product[], limit = 4): Product[] => {
    const searchTokens = tokenize(query);
    if (searchTokens.length === 0) {
        return [];
    }

    const queryTokens = expandQueryTokens(searchTokens);
    const queryVector = buildTermFrequency(queryTokens);
    const normalizedQuery = searchTokens.join(" ");

    const scoredProducts = products
        .filter((product) => product.name.toLowerCase().trim() !== normalizedQuery)
        .map((product, index) => {
            const productText = [product.name, product.description ?? "", product.category_name ?? ""].join(" ");
            const categoryVector = buildTermFrequency(tokenize(product.category_name ?? ""));
            const categoryScore = cosineSimilarity(queryVector, categoryVector);
            return {
                product,
                index,
                score: cosineSimilarity(queryVector, buildTermFrequency(tokenize(productText))) + categoryScore * 0.75,
                categoryScore,
            };
        });

    const hasCategoryMatch = scoredProducts.some(({categoryScore}) => categoryScore > 0);

    return scoredProducts
        .filter(({score, categoryScore}) => score > 0 && (!hasCategoryMatch || categoryScore > 0))
        .sort((left, right) => right.score - left.score || left.index - right.index)
        .slice(0, limit)
        .map(({product}) => product);
};