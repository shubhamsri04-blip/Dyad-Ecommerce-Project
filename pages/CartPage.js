
const { expect } = require('@playwright/test');

const { toCents } = require('../utils/priceUtils');

class CartPage {

    constructor(page) {

        this.page = page;

        this.cartItems = page.locator('.cart_item');

        this.checkoutButton = page.locator('#checkout');
    }

    async getCartProducts() {

        await expect(this.cartItems.first()).toBeVisible();

        const products = [];

        const count = await this.cartItems.count();

        for (let i = 0; i < count; i++) {

            const item = this.cartItems.nth(i);

            const name = await item
                .locator('.inventory_item_name')
                .innerText();

            const priceText = await item
                .locator('.inventory_item_price')
                .innerText();

            const quantity = Number(
                await item.locator('.cart_quantity')
                    .innerText()
            );

            products.push({
                name: name,
                price: toCents(priceText),
                quantity: quantity
            });
        }

        return products;
    }

    async calculateCartTotal() {

        const products = await this.getCartProducts();

        return products.reduce(
            (total, product) =>
                total + product.price * product.quantity,
            0
        );
    }

    async checkout() {

        await this.checkoutButton.click();
    }
}

module.exports = CartPage;
