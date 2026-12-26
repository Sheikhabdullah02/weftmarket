const FREE_SHIPPING_FROM = 5000;
const SHIPPING = 499;

// Adds up in pence, so the cart, the checkout and the saved order always agree.
module.exports = (items) => {
    const subtotal = items.reduce((sum, i) => sum + Math.round(i.price * 100) * i.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
    const vat = Math.round(subtotal * 0.2);
    const pounds = (pence) => (pence / 100).toFixed(2);
    return {
        subtotal: pounds(subtotal),
        shipping: pounds(shipping),
        vat: pounds(vat),
        total: pounds(subtotal + shipping + vat),
        toFreeShipping: pounds(Math.max(0, FREE_SHIPPING_FROM - subtotal))
    };
};
