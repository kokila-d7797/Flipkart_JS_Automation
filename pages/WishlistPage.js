const { expect } = require('@playwright/test');

class WishlistPage {
    constructor(page, testData) {
        this.page = page;
        this.testData = testData;

        this.wishlistMenu = page
            .locator('a[href="/wishlist"], a[href="/account/wishlist"]')
            .filter({ hasText: testData.menuText })
            .first();
        this.wishlistMenuHighlighted = this.wishlistMenu.locator(
            'div.aHEnsO.POpXL2'
        );
        this.wishlistHeading = page
            .getByText(testData.pageHeadingPattern, { exact: false })
            .first();
        this.productCards = page.locator(
            'a[href*="/p/"]:has(img[alt]:not([alt=""]))'
        );
        this.productImages = this.productCards.locator('img');
        this.productNames = this.productCards.locator(
            'img[alt]:not([alt=""])'
        );
        this.sellingPricePattern = testData.validation.sellingPricePattern;
        this.originalPricePattern = testData.validation.originalPricePattern;
        this.discountPattern = testData.validation.discountPattern;
        this.unavailableStatusPattern =
            testData.validation.unavailableStatusPattern;
        this.priceNotAvailableText =
            testData.validation.priceNotAvailableText;
    }

    async navigateToWishlist(accountPage, accountUrl) {
        await accountPage.openAccountPage(accountUrl);
        await accountPage.verifySidebarSections();
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.profileInformation,
            this.testData.urlPatterns.profileInformation
        );
        await accountPage.navigateToMenuItem(
            this.wishlistMenu,
            this.testData.urlPatterns.wishlist
        );
        await this.validateWishlistHeading();
    }

    async validateWishlistMenuHighlighted() {
        await expect(this.wishlistMenu).toBeVisible();
        await expect(this.wishlistMenuHighlighted).toBeVisible();
        await expect(this.wishlistMenuHighlighted).toHaveClass(
            this.testData.validation.highlightedClassPattern
        );
    }

    async validateWishlistHeading() {
        await expect(this.wishlistHeading).toBeVisible();
        await expect(this.wishlistHeading).toHaveText(
            this.testData.pageHeadingPattern
        );
    }

    async getWishlistProductCount() {
    await this.validateWishlistHeading();

    await expect(this.productCards.first()).toBeVisible({
        timeout: 10000
    });
    return await this.productCards.count();
    }

    async getDisplayedWishlistProducts() {
        const count = await this.getWishlistProductCount();
        if (count > 0) {
            await expect(this.productCards.first()).toBeVisible();
        }
        return this.productCards;
    }

    async validateProductImage(index) {
        const image = this.productImages.nth(index);
        await expect(image).toBeVisible();
        await expect(image).toHaveAttribute(
            'src',
            this.testData.validation.nonEmptyText
        );
    }

    async validateProductName(index) {
        const name = this.productNames.nth(index);
        await expect(name).toHaveAttribute(
            'alt',
            this.testData.validation.nonEmptyText
        );
    }

    async validateDisplayedProducts() {
        const count = await this.getWishlistProductCount();
        for (let index = 0; index < count; index += 1) {
            await this.validateProductImage(index);
            await this.validateProductName(index);
        }
        return count;
    }

    getSellingPriceLocator(index) {
        return this.productCards
            .nth(index)
            .locator('div:not(:has(div, span)), span:not(:has(div, span))')
            .filter({ hasText: this.sellingPricePattern })
            .first();
    }

    getOriginalPriceLocator(index) {
        return this.productCards
            .nth(index)
            .locator(
                's, del, strike, [style*="line-through" i], ._3I9_wc'
            )
            .filter({ hasText: this.originalPricePattern })
            .first();
    }

    getDiscountLocator(index) {
        return this.productCards
            .nth(index)
            .getByText(this.discountPattern, { exact: false })
            .first();
    }

    getAvailabilityStatusLocator(index) {
        return this.productCards
            .nth(index)
            .getByText(this.unavailableStatusPattern, { exact: false })
            .first();
    }

    getPriceNotAvailableLocator(index) {
        return this.productCards
            .nth(index)
            .getByText(this.priceNotAvailableText, { exact: true })
            .first();
    }

    getAssuredBadgeLocator(index) {
        return this.productCards.nth(index).locator(
            'img[alt*="assured" i], img[src*="assured" i], ' +
            '[aria-label*="assured" i]'
        ).first();
    }

    getRemoveProductLocator(index) {
        return this.productCards.nth(index).locator(
            'xpath=ancestor::*[' +
            './/*[contains(translate(@aria-label, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@aria-label, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@title, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@title, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@alt, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@alt, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@src, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@src, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete")]' +
            '[1]//*[contains(translate(@aria-label, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@aria-label, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@title, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@title, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@alt, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@alt, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete") ' +
            'or contains(translate(@src, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "remove") ' +
            'or contains(translate(@src, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "delete")]'
        ).first();
    }

    async getMatchingProductIndexes(locatorFactory) {
        const count = await this.getWishlistProductCount();
        const indexes = [];

        for (let index = 0; index < count; index += 1) {
            if (await locatorFactory(index).count() > 0) {
                indexes.push(index);
            }
        }

        return indexes;
    }

    async validateSellingPrice(index) {
        const sellingPrice = this.getSellingPriceLocator(index);
        await expect(
            sellingPrice,
            `Selling price should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
        await expect(
            sellingPrice,
            `Selling price should be populated for wishlist product ${index + 1}.`
        ).toHaveText(this.sellingPricePattern);
    }

    async validateOriginalPriceAndDiscount(index) {
        const originalPrice = this.getOriginalPriceLocator(index);
        const discount = this.getDiscountLocator(index);

        await expect(
            originalPrice,
            `Original price should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
        await expect(
            originalPrice,
            `Original price should have a valid format for wishlist product ${index + 1}.`
        ).toHaveText(this.originalPricePattern);
        await expect(
            discount,
            `Discount should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
        await expect(
            discount,
            `Discount should contain a valid percentage for wishlist product ${index + 1}.`
        ).toHaveText(this.discountPattern);
    }

    async validateAvailabilityStatus(index) {
        const availabilityStatus = this.getAvailabilityStatusLocator(index);
        await expect(
            availabilityStatus,
            `Availability status should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
        await expect(
            availabilityStatus,
            `Availability status should identify an unavailable product at index ${index + 1}.`
        ).toHaveText(this.unavailableStatusPattern);
    }

    async validatePriceNotAvailable(index) {
        const priceNotAvailable = this.getPriceNotAvailableLocator(index);
        await expect(
            priceNotAvailable,
            `Unavailable price label should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
        await expect(
            priceNotAvailable,
            `Unavailable price label should have the expected text at index ${index + 1}.`
        ).toHaveText(this.priceNotAvailableText);
    }

    async validateAssuredBadge(index) {
        const assuredBadge = this.getAssuredBadgeLocator(index);
        await expect(
            assuredBadge,
            `Assured badge should be visible for wishlist product ${index + 1}.`
        ).toBeVisible();
    }

    async openProductDetails(index) {
        const productCard = this.productCards.nth(index);
        const productName = await this.productNames.nth(index).getAttribute('alt');

        expect(productName, `Product name should be available at index ${index + 1}.`)
            .toBeTruthy();
        await productCard.click();
        await expect(
            this.page,
            `Product details URL should open for ${productName}.`
        ).toHaveURL(this.testData.urlPatterns.productDetails);
        await expect(
            this.page.getByText(productName, { exact: false }).first(),
            `Product details should display ${productName}.`
        ).toBeVisible();

        return productName;
    }

    async removeWishlistProduct(index) {
        const productName = await this.productNames.nth(index).getAttribute('alt');
        const initialCount = await this.getWishlistProductCount();
        const removeButton = this.getRemoveProductLocator(index);

        expect(productName, `Product name should be available at index ${index + 1}.`)
            .toBeTruthy();
        await expect(
            removeButton,
            `Remove control should be visible for ${productName}.`
        ).toBeVisible();
        await removeButton.click();
        await expect
            .poll(
                () => this.getWishlistProductCount(),
                `Wishlist count should decrease after removing ${productName}.`
            )
            .toBe(initialCount - 1);

        return productName;
    }

    async validateRemovedProduct(productName) {
        const removedProduct = this.productCards.filter({
            hasText: productName
        });

        await expect(
            removedProduct,
            `Removed product ${productName} should no longer be displayed.`
        ).toHaveCount(0);
    }
}

module.exports = WishlistPage;
