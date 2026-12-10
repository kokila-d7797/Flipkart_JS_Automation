require('dotenv').config();
const { test, expect } = require('../Fixtures/flipkart');
const WishlistPage = require('../pages/WishlistPage');
const testData = require('../test-data/wishlistData');

test.describe.configure({ mode: 'serial' });

test.describe('Flipkart - Wishlist Module', () => {
    test.setTimeout(10 * 60 * 1000);

    let page;
    let accountPage;
    let wishlistPage;
    let removedProductName;

    test.beforeAll(async ({ accountSession }) => {
        ({ page, accountPage } = accountSession);
        wishlistPage = new WishlistPage(page, testData);
    });

    test.beforeEach(async () => {
        await wishlistPage.navigateToWishlist(
            accountPage,
            process.env.FLIPKART_ACCOUNT_URL
        );
    });

    test('WISH_01 - Navigate to My Wishlist from My Profile', async () => {
        await expect(page).toHaveURL(testData.urlPatterns.wishlist);
        await wishlistPage.validateWishlistHeading();
    });

    test('WISH_02 - Wishlist menu is highlighted', async () => {
        await wishlistPage.validateWishlistMenuHighlighted();
    });

    test('WISH_03 - Wishlist heading is displayed', async () => {
        await wishlistPage.validateWishlistHeading();
    });

    test('WISH_04 - Product count matches displayed cards', async () => {
        const count = await wishlistPage.getWishlistProductCount();
        const products = await wishlistPage.getDisplayedWishlistProducts();
        await expect(products).toHaveCount(count);
    });

    test('WISH_05 - Wishlist products are displayed', async () => {
        const count = await wishlistPage.getWishlistProductCount();
        test.skip(count === 0, 'No wishlist products are available for this account.');

        const products = await wishlistPage.getDisplayedWishlistProducts();
        await expect(products.first()).toBeVisible();
    });

    test('WISH_06 - Product images are displayed', async () => {
        const count = await wishlistPage.getWishlistProductCount();
        test.skip(count === 0, 'No wishlist products are available for this account.');

        for (let index = 0; index < count; index += 1) {
            await wishlistPage.validateProductImage(index);
        }
    });

    test('WISH_07 - Product names are displayed', async () => {
        const count = await wishlistPage.getWishlistProductCount();
        test.skip(count === 0, 'No wishlist products are available for this account.');

        for (let index = 0; index < count; index += 1) {
            await wishlistPage.validateProductName(index);
        }
    });

    test('WISH_08 - Every displayed product has an image and name', async () => {
        const count = await wishlistPage.getWishlistProductCount();
        test.skip(count === 0, 'No wishlist products are available for this account.');
        const validatedCount = await wishlistPage.validateDisplayedProducts();
        await expect(validatedCount).toBe(count);
    });

    test('WISH_09 - Wishlist products persist after refresh', async () => {
        const initialCount = await wishlistPage.getWishlistProductCount();
        await page.reload({ waitUntil: 'domcontentloaded' });
        await wishlistPage.validateWishlistHeading();
        const refreshedCount = await wishlistPage.getWishlistProductCount();
        await expect(refreshedCount).toBe(initialCount);
    });

    test('WISH_10 - Wishlist remains accessible after returning to account', async () => {
        await accountPage.openAccountPage(process.env.FLIPKART_ACCOUNT_URL);
        await accountPage.verifySidebarSections();
        await accountPage.navigateToMenuItem(
            wishlistPage.wishlistMenu,
            testData.urlPatterns.wishlist
        );
        await wishlistPage.validateWishlistHeading();
        await expect(page).toHaveURL(testData.urlPatterns.wishlist);
    });
});