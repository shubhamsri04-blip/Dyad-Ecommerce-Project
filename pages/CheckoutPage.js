
const { toCents } = require('../utils/priceUtils');

class CheckoutPage {

    constructor(page) {

        this.page = page;

        this.firstName = page.locator('#first-name');

        this.lastName = page.locator('#last-name');

        this.postalCode = page.locator('#postal-code');

        this.continueButton = page.locator('#continue');

        this.subtotal = page.locator('.summary_subtotal_label');

        this.tax = page.locator('.summary_tax_label');

        this.total = page.locator('.summary_total_label');

        this.finishButton = page.locator('#finish');

        this.confirmationMessage =
            page.locator('.complete-header');

        this.orderItems = page.locator('.cart_item');
    }

    async enterCustomerDetails(customer) {

        await this.firstName.fill(customer.firstName);

        await this.lastName.fill(customer.lastName);

        await this.postalCode.fill(customer.postalCode);

        await this.continueButton.click();
    }

    async getOrderProductNames() {

        return await this.orderItems
            .locator('.inventory_item_name')
            .allInnerTexts();
    }

    async getBillingDetails() {

        return {

            subtotal: toCents(
                await this.subtotal.innerText()
            ),

            tax: toCents(
                await this.tax.innerText()
            ),

            total: toCents(
                await this.total.innerText()
            )
        };
    }

    async finishOrder() {

        await this.finishButton.click();
    }
}

module.exports = CheckoutPage;
