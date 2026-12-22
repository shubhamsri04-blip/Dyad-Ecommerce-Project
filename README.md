
# Dyad Tech - E-Commerce Automation Project

## Author

Shubham Srivastava
Senior QA Engineer

## Project Overview

This project demonstrates end-to-end automation
testing of the SauceDemo e-commerce application
using Playwright and JavaScript.

The framework validates the complete customer
purchase journey, dynamic product selection,
cart functionality, checkout, billing calculations,
order confirmation and PDF invoice validation.

## Application Under Test

https://www.saucedemo.com/

## Technology Stack

- Playwright
- JavaScript
- Node.js
- Page Object Model (POM)
- JSON Test Data
- PDFKit
- PDF-Parse
- Playwright HTML Reporter
- Visual Studio Code
- Git and GitHub

## Framework Design

The framework follows the Page Object Model
design pattern to improve maintainability,
reusability and separation of responsibilities.

## Project Structure

    Dyad-Ecommerce-Project/
    |
    |-- pages/
    |   |-- LoginPage.js
    |   |-- InventoryPage.js
    |   |-- CartPage.js
    |   |-- CheckoutPage.js
    |
    |-- testData/
    |   |-- customer.json
    |
    |-- tests/
    |   |-- orderValidation.spec.js
    |
    |-- utils/
    |   |-- priceUtils.js
    |   |-- pdfUtils.js
    |
    |-- invoices/
    |   |-- order-invoice.pdf
    |
    |-- playwright-report/
    |-- test-results/
    |-- playwright.config.js
    |-- package.json
    |-- package-lock.json
    |-- .gitignore
    |-- README.md

## Automated Test Scenarios

1. Login to SauceDemo using valid credentials.
2. Fetch all available product names and prices.
3. Identify the highest and lowest priced products.
4. Add both selected products to the shopping cart.
5. Validate cart products, quantities and subtotal.
6. Enter customer details and proceed to checkout.
7. Validate checkout products and billing amounts.
8. Complete the order and verify confirmation.
9. Generate and validate the PDF invoice.

## Key Framework Features

- Page Object Model architecture
- Reusable page methods
- Dynamic product selection
- Data-driven testing using JSON
- Product and price validation
- Cart and checkout validation
- Billing calculation verification
- PDF invoice generation and text extraction
- Playwright assertions
- Step-by-step execution reporting
- PDF attachment in HTML report

## Prerequisites

- Node.js
- npm
- Visual Studio Code
- Git
- Internet connection

## Installation

Install project dependencies:

    npm ci

Install Playwright browsers:

    npx playwright install

## Test Execution

Run tests in headless mode:

    npx playwright test

Run tests in headed mode:

    npx playwright test --headed

Run a specific test file:

    npx playwright test tests/orderValidation.spec.js

Run tests in debug mode:

    npx playwright test --debug

## HTML Report

Execute the following command:

    npx playwright show-report

The HTML report provides test execution status,
individual test steps, execution duration and
available attachments.

## PDF Invoice Validation

PDFKit is used to generate a test invoice.

PDF-Parse is used to extract the generated
PDF content for validation.

The following details are validated:

- Customer name
- Postal code
- Product names
- Product quantities
- Unit prices
- Subtotal
- Tax
- Total amount

Generated invoice location:

    invoices/order-invoice.pdf

The generated invoice is also attached to
the Playwright HTML report.

## Assumptions and Limitations

SauceDemo does not provide a native downloadable
PDF invoice. Therefore, the automation framework
generates a test invoice using captured order data
and validates its contents.

This validates framework-generated PDF content,
not an application-generated invoice.

## Latest Test Execution Results

- Total automated tests: 1
- Passed: 1
- Failed: 0
- Business validation steps: 9
- Successful business steps: 9
- Test execution duration: 3.3 seconds

## Conclusion

The automation framework successfully validates
the complete e-commerce purchase journey,
including dynamic product selection, checkout,
billing verification, order confirmation and
PDF invoice content validation.
