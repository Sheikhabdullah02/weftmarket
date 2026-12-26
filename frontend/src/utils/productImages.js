const KEYWORD_IMAGES = [
    {
        keys: ['t-shirt', 'tee', 'henley', 'polo', 'shirt'],
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['hoodie', 'sweatshirt'],
        image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['jacket', 'bomber', 'trucker', 'windbreaker', 'denim'],
        image: 'https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['trouser', 'jean', 'jogger', 'chino', 'cargo'],
        image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['short'],
        image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['cap', 'hat', 'beanie'],
        image: 'https://images.unsplash.com/photo-1533055640609-24b498dfd74c?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['bag', 'backpack', 'tote', 'crossbody', 'duffle', 'laptop'],
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['sunglass'],
        image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80'
    },
    {
        keys: ['belt'],
        image: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=80'
    }
];

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=900&q=80';

export const getProductFallbackImage = (product) => {
    const words = `${product.name} ${product.category_name || ''}`.toLowerCase();
    return KEYWORD_IMAGES.find(({ keys }) => keys.some((key) => words.includes(key)))?.image || DEFAULT_IMAGE;
};

export const getProductImageSrc = (product) =>
    product.image_url ? `${product.image_url}?auto=format&fit=crop&w=900&q=80` : getProductFallbackImage(product);

// Switch to the fallback once. If that photo fails too, setting it again would loop forever.
export const showFallbackImage = (product) => (e) => {
    const fallback = getProductFallbackImage(product);
    if (e.target.src !== fallback) e.target.src = fallback;
};
