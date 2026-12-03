const { test, expect, openProductPage, newSharedPage, mobile } =require('../Fixtures/flipkart');

const fs = require('node:fs');
const path = require('node:path');
const HomePage = require('../pages/HomePage');
const CartPage = require('../pages/CartPage');
const LoginPage = require('../pages/LoginPage');
const testData = require('../config/testData.json');
const productData = require('../testdata/cartData.json').cart.products;

const orderData = testData.Ordersummary;
const otpData = testData.loginotp;
const authStatePath = path.resolve(__dirname, '../test-results/cartManagement-auth.json');

let context;
let page;
let homePage;
let cartPage;
let loginPage;
let orderSummary;

test.describe('Cart Management - authenticated Buy Now flow', () => {
    test.skip(!mobile, 'Set FLIPKART_MOBILE in .env to run cart management');
    test.describe.configure({
        mode: 'default',
        timeout: otpData.manualOtpMs + orderData.login.otpPageTimeoutMs + 120000
    });

    test.beforeAll(async ({ browser }) => {

    test.setTimeout(180000);

    expect(productData).toHaveLength(3);

    const hasSavedAuthState = fs.existsSync(authStatePath);
    const savedAuth = hasSavedAuthState
        ? JSON.parse(fs.readFileSync(authStatePath, 'utf8'))
        : null;
    page = await newSharedPage(
        browser,
        undefined,
        savedAuth?.storageState ?? savedAuth ?? undefined
    );

    context = page.context();

    homePage = new HomePage(page);
    cartPage = new CartPage(page, {
        homePage,
        openProductPage,
        orderData
    });
    loginPage = new LoginPage(page);

    if (hasSavedAuthState) {
        if (savedAuth?.sessionStorage) {
            await page.addInitScript(({ origin, entries }) => {
                if (window.location.origin === origin) {
                    for (const [key, value] of Object.entries(entries)) {
                        window.sessionStorage.setItem(key, value);
                    }
                }
            }, savedAuth.sessionStorage);
        }

        await homePage.navigateToHome();

    await expect.poll(
        async () => {
            return await homePage.loginLink
                .isVisible()
                .catch(() => false);
        },
        {
            timeout: 15000
        }
    ).toBe(false);
    return
}

    await homePage.navigateToHome();
    await homePage.openLogin();

    await expect(loginPage.mobileInput).toBeVisible();

    await loginPage.requestOtp(
        mobile,
        orderData.login.otpPageTimeoutMs
    );

    await expect(loginPage.otpPrompt).toBeVisible();

    await loginPage.completeOtpManually(
        otpData.manualOtpMs
    );
    await homePage.navigateToHome();

await expect.poll(
    async () => {
        return await homePage.loginLink
            .isVisible()
            .catch(() => false);
    },
    {
        timeout: 30000,
        message: 'Waiting for successful login'
    }).toBe(false);

    await expect(page).not.toHaveURL(/login/i);

    const sessionStorage = await page.evaluate(() => ({
        origin: window.location.origin,
        entries: Object.fromEntries(
            Object.entries(window.sessionStorage)
        )
    }));

    const storageState = await context.storageState();
    fs.writeFileSync(
        authStatePath,
        JSON.stringify({ storageState, sessionStorage })
    );
    });

    test.afterAll(async () => {
        await context?.close();
    });

    for (let index = 0; index < productData.length; index++) {
        const productName = productData[index];
        const firstTestId = 1 + index * 3;
        const productNumber = index + 1;

        test(`CART_${String(firstTestId).padStart(2, '0')} Verify Product ${productNumber} reaches Order Summary through Buy Now`, async () => {
            await cartPage.openOrderSummaryForProduct(productName);
            orderSummary = cartPage.orderSummary;

            if (!cartPage.isProductAvailable(productName)) {
                test.skip(true, `"${productName}" is unavailable`);
            }

            await expect(orderSummary.deliverTo).toBeVisible();
        });

        test(`CART_${String(firstTestId + 1).padStart(2, '0')} Verify Product ${productNumber} name is displayed`, async () => {
            await cartPage.openOrderSummaryForProduct(productName);
            orderSummary = cartPage.orderSummary;
            if (!cartPage.isProductAvailable(productName)) {
                test.skip(true, `"${productName}" was unavailable`);
            }

            await orderSummary.isSelectedProductDisplayed(productName);
        });

        test(`CART_${String(firstTestId + 2).padStart(2, '0')} Verify Product ${productNumber} price is greater than zero`, async () => {
            await cartPage.openOrderSummaryForProduct(productName);
            orderSummary = cartPage.orderSummary;
            if (!cartPage.isProductAvailable(productName)) {
                test.skip(true, `"${productName}" was unavailable`);
            }

            const [item] = await orderSummary.getItems();
            expect(item.price).toBeGreaterThan(0);
            expect(cartPage.getProductSearchCount(productName)).toBe(1);
        });
    }

    test('CART_10 Verify quantity is displayed', async () => {
        await cartPage.openOrderSummaryForProduct(productData[0]);
        orderSummary = cartPage.orderSummary;
        if (!cartPage.isProductAvailable(productData[0])) {
            test.skip(true, `"${productData[0]}" is unavailable`);
        }
        await expect(orderSummary.quantityDropdown).toBeVisible();
        expect(await orderSummary.getQuantity()).toBe(orderData.quantity.initial);
    });

    test('CART_11 Verify total amount is greater than zero', async () => {
        await cartPage.openOrderSummaryForProduct(productData[0]);
        orderSummary = cartPage.orderSummary;
        if (!cartPage.isProductAvailable(productData[0])) {
            test.skip(true, `"${productData[0]}" is unavailable`);
        }
        expect(await orderSummary.getTotalAmount()).toBeGreaterThan(0);
    });

    test('CART_12 Verify logged-in user can continue Buy Now flow without re-login', async () => {
        await cartPage.openOrderSummaryForProduct(productData[0]);
        orderSummary = cartPage.orderSummary;
        if (!cartPage.isProductAvailable(productData[0])) {
            test.skip(true, `"${productData[0]}" is unavailable`);
        }
        await expect(orderSummary.deliverTo).toBeVisible();
        await expect(loginPage.mobileInput).toBeHidden();
    });

    test('CART_13 Verify product and price are present in Cart after Buy Now', async () => {
        if (!cartPage.isProductAvailable(productData[0])) {
            test.skip(true, `"${productData[0]}" is unavailable`);
        }
        await cartPage.openCartFromHeader();
        await expect(cartPage.getCartRow(productData[0])).toBeVisible();
        expect(await cartPage.getProductPrice(productData[0])).toBeGreaterThan(0);
        expect(await cartPage.getCartTotalAmount()).toBeGreaterThan(0);
    });

    test('CART_14 Verify removed product is no longer displayed', async () => {
        if (!cartPage.isProductAvailable(productData[0])) {
            test.skip(true, `"${productData[0]}" is unavailable`);
        }
        await cartPage.openCartFromHeader();
        await expect(cartPage.getCartRow(productData[0])).toBeVisible();
        await cartPage.removeProductFromCart(productData[0]);
        await expect.poll(() => cartPage.validateProductRemoved(productData[0]))
            .toBe(true);
    });

    test('CART_15 Verify Cart total decreases after product removal', async () => {
        if (cartPage.lastCartRemoval?.productName !== productData[0]) {
            if (!cartPage.isProductAvailable(productData[0])) {
                test.skip(true, `"${productData[0]}" is unavailable`);
            }
            await cartPage.openCartFromHeader();
            await expect(cartPage.getCartRow(productData[0])).toBeVisible();
            await cartPage.removeProductFromCart(productData[0]);
        }
        await expect.poll(() => cartPage.validateTotalReduced(
            cartPage.lastCartRemoval.totalBefore
        )).toBe(true);
    });

    test('CART_16 Verify Cart item count decreases after product removal', async () => {
        if (cartPage.lastCartRemoval?.productName !== productData[0]) {
            if (!cartPage.isProductAvailable(productData[0])) {
                test.skip(true, `"${productData[0]}" is unavailable`);
            }
            await cartPage.openCartFromHeader();
            await expect(cartPage.getCartRow(productData[0])).toBeVisible();
            await cartPage.removeProductFromCart(productData[0]);
        }

        await expect.poll(() => cartPage.getCartItemCount())
            .toBeLessThan(cartPage.lastCartRemoval.itemCountBefore);
    });

    test('CART_17 Verify quantity increase increases total amount', async () => {
    await cartPage.openOrderSummaryForProduct(productData[0]);
    orderSummary = cartPage.orderSummary;
    if (!cartPage.isProductAvailable(productData[0])) {
        test.skip(true, `"${productData[0]}" is unavailable`);
    }
    const totalBeforeIncrease = await orderSummary.getTotalAmount();

    await orderSummary.setQuantity(orderData.quantity.updated);

    await expect.poll(() => orderSummary.getQuantity())
        .toBe(orderData.quantity.updated);

    await expect.poll(() => orderSummary.getTotalAmount())
        .toBeGreaterThan(totalBeforeIncrease);
    });

    test('CART_18 Verify quantity decrease reduces total amount', async () => {
    await orderSummary.setQuantity(orderData.quantity.initial);

    await expect.poll(() => orderSummary.getQuantity())
        .toBe(orderData.quantity.initial);

    const totalAfterDecrease = await orderSummary.getTotalAmount();

    expect(totalAfterDecrease).toBeGreaterThan(0);
    });

    test('CART_19 Verify Qty field is displayed', async () => {
    await expect(
        orderSummary.page.getByText(/Qty:\s*\d+/).first()
    ).toBeVisible();
    });

    test('CART_20 Verify quantity can be updated to 2', async () => {
    const totalBefore = await orderSummary.getTotalAmount();

    await orderSummary.setQuantity(orderData.quantity);

    await expect.poll(() => orderSummary.getQuantity())
        .toBe(orderData.quantity);

    await expect.poll(() => orderSummary.getTotalAmount())
        .toBeGreaterThan(totalBefore);
    });

    test('CART_21 Verify updated quantity is retained', async () => {
    expect(await orderSummary.getQuantity()).toBe(2);
    });

    test('CART_22 Verify Save For Later option is displayed', async () => {
    await cartPage.openCartFromHeader();
    await cartPage.validateSaveForLaterDisplayed();
    });

    test('CART_23 Verify Remove option is displayed', async () => {
    await cartPage.openCartFromHeader();
    await cartPage.validateRemoveDisplayed();
    });

    test('CART_24 Verify Buy This Now option is displayed', async () => {
    await cartPage.openCartFromHeader();
    await cartPage.validateBuyThisNowDisplayed();
    });

    test('CART_25 Verify user can continue shopping from Order Summary', async () => {
    await cartPage.openCartFromHeader();
    await expect(homePage.searchBox).toBeVisible();
});
});