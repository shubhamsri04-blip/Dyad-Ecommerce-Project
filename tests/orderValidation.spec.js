
const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');

const InventoryPage = require('../pages/InventoryPage');

const CartPage = require('../pages/CartPage');

const CheckoutPage = require('../pages/CheckoutPage');

const customer = require('../testData/customer.json');

const { formatMoney } = require('../utils/priceUtils');


const fs = require('fs');

const path = require('path');

const {
    generateInvoice,
    readInvoice
} = require('../utils/pdfUtils');



test('Validate e-commerce order journey', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);

    const inventoryPage = new InventoryPage(page);

    const cartPage = new CartPage(page);

    const checkoutPage = new CheckoutPage(page);

    let highest;
    let lowest;
    let expectedSubtotal;
    let billing;
    let purchasedProducts;


    // STEP 1: Login

    await test.step('Login to SauceDemo', async () => {

        await loginPage.navigate();

        await loginPage.login(
            customer.username,
            customer.password
        );

        await expect(page).toHaveURL(/inventory\.html/);

        console.log('Login successful');

    });


    // STEP 2: Fetch all products

    await test.step('Fetch all product names and prices', async () => {

        const products = await inventoryPage.getAllProducts();

        console.table(products.map(product => ({
            name: product.name,
            price: formatMoney(product.price)
        })));

        expect(products.length).toBeGreaterThanOrEqual(2);

    });


    // STEP 3: Identify highest and lowest prices

    await test.step('Identify highest and lowest priced products', async () => {

        const selectedProducts =
            await inventoryPage.getHighestAndLowestProducts();

        highest = selectedProducts.highest;

        lowest = selectedProducts.lowest;

        expect(highest.name).not.toBe(lowest.name);

        expect(highest.price)
            .toBeGreaterThanOrEqual(lowest.price);

        expectedSubtotal = highest.price + lowest.price;

        console.log('Highest priced product:',
            highest.name, formatMoney(highest.price));

        console.log('Lowest priced product:',
            lowest.name, formatMoney(lowest.price));

        console.log('Expected subtotal:',
            formatMoney(expectedSubtotal));

    });


    // STEP 4: Add products to cart

    await test.step('Add selected products to cart', async () => {

        await inventoryPage.addProductToCart(highest.name);

        await inventoryPage.addProductToCart(lowest.name);

        await expect(inventoryPage.cartBadge).toHaveText('2');

        console.log('Both products added successfully');

        await inventoryPage.openCart();

        await expect(page).toHaveURL(/cart\.html/);

        console.log('Cart page opened successfully');

    });


    // STEP 5: Validate cart

    await test.step('Validate cart products and subtotal', async () => {

        const cartProducts = await cartPage.getCartProducts();

        expect(cartProducts).toHaveLength(2);

        expect(cartProducts).toEqual(
            expect.arrayContaining([
                {
                    name: highest.name,
                    price: highest.price,
                    quantity: 1
                },
                {
                    name: lowest.name,
                    price: lowest.price,
                    quantity: 1
                }
            ])
        );

        const actualCartTotal =
            await cartPage.calculateCartTotal();

        expect(actualCartTotal).toBe(expectedSubtotal);

        console.log('Cart products validated successfully');

        console.log('Cart quantities validated successfully');

        console.log('Cart subtotal validated:',
            formatMoney(actualCartTotal));

    });


    // STEP 6: Enter customer details

    await test.step('Enter customer details and checkout', async () => {

        await cartPage.checkout();

        await expect(page)
            .toHaveURL(/checkout-step-one\.html/);

        await checkoutPage.enterCustomerDetails(customer);

        await expect(page)
            .toHaveURL(/checkout-step-two\.html/);

        console.log('Customer details submitted successfully');

    });


    // STEP 7: Validate checkout billing

    await test.step('Validate checkout products and billing', async () => {

        const checkoutNames =
            await checkoutPage.getOrderProductNames();

        expect(checkoutNames).toHaveLength(2);

        expect(checkoutNames).toEqual(
            expect.arrayContaining([
                highest.name,
                lowest.name
            ])
        );

        purchasedProducts = await cartPage.getCartProducts();

        expect(purchasedProducts).toHaveLength(2);

        expect(purchasedProducts).toEqual(
            expect.arrayContaining([
                {
                    name: highest.name,
                    price: highest.price,
                    quantity: 1
                },
                {
                    name: lowest.name,
                    price: lowest.price,
                    quantity: 1
                }
            ])
        );

        billing = await checkoutPage.getBillingDetails();

        expect(billing.subtotal).toBe(expectedSubtotal);

        expect(billing.tax).toBeGreaterThanOrEqual(0);

        expect(billing.total)
            .toBe(expectedSubtotal + billing.tax);

        console.log('Subtotal:', formatMoney(billing.subtotal));

        console.log('Tax:', formatMoney(billing.tax));

        console.log('Final billing amount:',
            formatMoney(billing.total));

        console.log('Billing validation successful');

    });


    // STEP 8: Complete order

    await test.step('Complete order and verify confirmation', async () => {

        await checkoutPage.finishOrder();

        await expect(page)
            .toHaveURL(/checkout-complete\.html/);

        await expect(checkoutPage.confirmationMessage)
            .toHaveText('Thank you for your order!');

        console.log('Order completed successfully');

    });


    // STEP 9: Generate and validate PDF invoice

    await test.step('Generate and validate PDF invoice', async () => {

        const invoicePath = path.join(
            __dirname,
            '../invoices/order-invoice.pdf'
        );

        await generateInvoice(
            invoicePath,
            customer,
            purchasedProducts,
            billing
        );

        expect(fs.existsSync(invoicePath)).toBeTruthy();

        expect(fs.statSync(invoicePath).size)
            .toBeGreaterThan(0);

        console.log('PDF invoice generated successfully');


        // Extract PDF contents

        const invoiceText = await readInvoice(invoicePath);

        const normalizedText = invoiceText
            .replace(/\s+/g, ' ')
            .trim();


        // Validate customer details

        expect(normalizedText).toContain(
            `Customer: ${customer.firstName} ${customer.lastName}`
        );

        expect(normalizedText).toContain(
            `Postal Code: ${customer.postalCode}`
        );


        // Validate product details

        for (const product of purchasedProducts) {

            expect(normalizedText).toContain(
                `${product.name} Quantity: ${product.quantity} ` +
                `Unit Price: ${formatMoney(product.price)} ` +
                `Amount: ${formatMoney(product.price * product.quantity)}`
            );

        }


        // Validate billing details

        expect(normalizedText).toContain(
            `Subtotal: ${formatMoney(expectedSubtotal)}`
        );

        expect(normalizedText).toContain(
            `Tax: ${formatMoney(billing.tax)}`
        );

        expect(normalizedText).toContain(
            `Total: ${formatMoney(expectedSubtotal + billing.tax)}`
        );

        expect(normalizedText).toContain(
            'Thank you for your order!'
        );


        // Attach invoice to Playwright report

        await testInfo.attach('Order Invoice', {

            path: invoicePath,

            contentType: 'application/pdf'

        });

        console.log('PDF customer details validated');

        console.log('PDF product details validated');

        console.log('PDF billing details validated');

        console.log('PDF invoice attached to HTML report');

    });


});
