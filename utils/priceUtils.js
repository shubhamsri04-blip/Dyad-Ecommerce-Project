
function toCents(priceText) {

    const cleaned = priceText.replace(/[^0-9.]/g, '');

    if (!cleaned) {
        throw new Error(`Invalid price: ${priceText}`);
    }

    const amount = Number(cleaned);

    if (!Number.isFinite(amount)) {
        throw new Error(`Invalid price: ${priceText}`);
    }

    return Math.round(amount * 100);
}

function formatMoney(cents) {

    return `$${(cents / 100).toFixed(2)}`;
}

module.exports = {
    toCents,
    formatMoney
};
