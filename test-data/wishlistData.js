module.exports = {
    menuText: 'My Wishlist',
    pageHeadingPattern: /My Wishlist(?: \(\d+\))?/i,
    validation: {
        highlightedClassPattern: /\baHEnsO\b.*\bPOpXL2\b/i,
        nonEmptyText: /\S+/,
        sellingPricePattern: /^₹[\d,]+(?:\.\d{2})?$/,
        originalPricePattern: /^₹[\d,]+(?:\.\d{2})?$/,
        discountPattern: /^\d+(?:\.\d+)?% off$/i,
        unavailableStatusPattern: /currently unavailable/i,
        priceNotAvailableText: 'Price: Not Available'
    },
    urlPatterns: {
        profileInformation: /\/account(?:[?#].*)?$/,
        wishlist: /\/wishlist(?:[/?#].*)?$/,
        productDetails: /\/p\/[^/?#]+(?:[/?#].*)?$/
    }
};
