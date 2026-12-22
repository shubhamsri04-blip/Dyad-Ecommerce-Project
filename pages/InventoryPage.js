
const { expect } = require('@playwright/test');

const { toCents } = require('../utils/priceUtils');

class InventoryPage {

    constructor(page) {

        this.page = page;

        this.products = page.locator('.inventory_item');

        this.cartIcon = page.locator('.shopping_cart_link');

        this.cartBadge = page.locator('.shopping_cart_badge');
    }

    async getAllProducts() {

        await expect(this.products.first()).toBeVisible();

        const productList = [];

        const count = await this.products.count();

        for (let i = 0; i < count; i++) {

            const product = this.products.nth(i);

            const name = await product
                .locator('.inventory_item_name')
                .innerText();

            const priceText = await product
                .locator('.inventory_item_price')
                .innerText();

            productList.push({
                name: name,
                price: toCents(priceText)
            });
        }

        return productList;
    }

    async getHighestAndLowestProducts() {

        const products = await this.getAllProducts();

        if (products.length < 2) {
            throw new Error('At least two products are required');
        }

        products.sort((a, b) => a.price - b.price);

        return {
            lowest: products[0],
            highest: products[products.length - 1]
        };
    }

    async addProductToCart(productName) {

        const product = this.products.filter({

            has: this.page.getByText(
                productName,
                { exact: true }
            )

        });

        await product.getByRole('button', {
            name: 'Add to cart',
            exact: true
        }).click();
    }

    async openCart() {

        await this.cartIcon.click();
    }
}

module.exports = InventoryPage;
