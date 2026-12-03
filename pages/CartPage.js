const BasePage = require('./BasePage');
const { expect } = require('@playwright/test');
const OrderSummaryPage = require('./OrderSummaryPage');

class CartPage extends BasePage {
    constructor(page, cartFlow = {}) {
        super(page);
        this.cartFlow = cartFlow;
        this.availableProducts = new Set();
        this.productSearchCounts = new Map();
        this.productPrices = {
            iphone: 0,
            book4: 0,
            s25: 0
        };
        this.currentProduct = null;
        this.currentProductName = null;
        this.searchResultsPage = null;
        this.currentSearchTerm = null;
        this.lastRemoval = null;
        this.lastCartRemoval = null;
        this.bindLocators(page);
    }

    bindLocators(page) {
        this.searchBox = page.getByPlaceholder(/Search for Products/i)
        this.cartIcon = page.getByText('Cart', { exact: true });
        this.priceDetailsSection = page.getByText('Price Details').first();
        this.totalAmountLabel = page.getByText('Total Amount').first();
        this.quantityLabels = page.getByText(/Qty:/i);
        this.buyNowInCart = page.getByText('Buy this now').first();
        this.saveForLater = page.getByText('Save for later').first();
        this.productTitle = page.getByRole('heading', { level: 1 }).first()
        this.productPrice = page.locator('div.Nx9bqj').first()
            .or(page.locator('[class*="Nx9bqj"]').first())
            .or(page.getByText(/₹\s*[\d,]+/).first());
        this.buyNowButton = page.getByRole('button', { name: /buy now/i })
            .or(page.getByText(/^buy now$/i)).first();
        this.unavailableMessage = page.getByText(/notify me|out of stock|currently unavailable/i).first();
        this.cancelRemoveButton = page.getByRole('button', { name: /^cancel$/i });
        this.itemLinks =page.getByText(/Qty:\s*\d+/i);
        this.removeButton = page.getByText('Remove', { exact: true });
        this.emptyCartMessage = page.getByText(/your cart is empty|missing cart items/i).first();
        this.placeOrderButton = page.getByRole('button', { name: /place order/i }).first();
        this.headerCartLink = page.getByRole('link', { name: /\bCart\b/i }).first();
         this.removeAction =page.locator('div').filter({ hasText: 'Remove' }).first();
        this.saveForLaterAction =page.locator('div').filter({ hasText: 'Save for later' }).first();
        this.buyThisNowAction =page.locator('div').filter({ hasText: 'Buy this now' }).first();

    }

    async searchProduct(productName) {
        const { homePage } = this.cartFlow;
        if (homePage) {
            await homePage.navigateToHome();
            this.page = homePage.page;
        } else {
            await this.page.goto('/', { waitUntil: 'domcontentloaded' });
        }

        this.bindLocators(this.page);
        await this.searchBox.fill(productName);
        await this.searchBox.press('Enter');
        await this.page.waitForURL(/\/search(?:\?|$)/i);
        this.currentSearchTerm = productName;
        this.searchResultsPage = this.page;
        const SearchPage = require('./Searchfunctionpage');
        await new SearchPage(this.page).waitForResults();
        console.log(`[Cart Management] Search results opened for "${productName}".`);
    }

    async openFirstEligibleProduct(productName) {
        const SearchPage = require('./Searchfunctionpage');
        await this.searchProduct(productName);
        const resultsPage = this.page;
        const searchPage = new SearchPage(resultsPage);
        const resultCards = searchPage.resultCards;
        await searchPage.waitForResults();
        const resultCount = await resultCards.count();

        for (let index = 0; index < resultCount; index++) {
            const result = resultCards.nth(index);
            const context = resultsPage.context();
            const previousPages = new Set(context.pages());
            let openedPage = null;
            const onPage = (candidate) => {
                if (!previousPages.has(candidate)) {
                    openedPage = candidate;
                }
            };

            context.on('page', onPage);
            try {
                await result.click();
            } finally {
                context.off('page', onPage);
            }

            this.page = openedPage || resultsPage;
            if (openedPage) {
                await openedPage.waitForLoadState('domcontentloaded');
                await openedPage.bringToFront();
            }
            this.bindLocators(this.page);
            await this.productTitle.waitFor({ state: 'visible' });

            const title = await this.getProductTitle();
            const normalizedTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '');
            const normalizedSearch = productName.toLowerCase().replace(/[^a-z0-9]/g, '');
            const titleMatches = normalizedTitle.includes(normalizedSearch);
            const addButtonVisible = await this.addToCartButton.isVisible().catch(() => false);
            const addButtonEnabled = addButtonVisible
                && await this.addToCartButton.isEnabled().catch(() => true);
            const unavailable = await this.unavailableMessage.isVisible().catch(() => false);

            if (titleMatches && addButtonEnabled && !unavailable) {
                this.currentProductName = productName;
                console.log(`[Cart Management] Opened eligible product "${title}".`);
                return true;
            }

            console.log(`[Cart Management] Skipping unavailable or ineligible result "${title}".`);
            if (openedPage) {
                await openedPage.close();
                await resultsPage.bringToFront();
            } else {
                await resultsPage.goBack();
                await resultsPage.waitForURL(/\/search(?:\?|$)/i);
                this.bindLocators(resultsPage);
            }
        }

        this.page = resultsPage;
        this.bindLocators(resultsPage);
        return false;
    }

    async getProductTitle() {
        await this.productTitle.waitFor({ state: 'visible' });
        return (await this.productTitle.innerText()).trim();
    }

    async getProductPrice(productName) {
        if (productName) {
            const rowText = await this.getCartRow(productName).innerText();
            const amounts = [...rowText.matchAll(/₹\s*([\d,]+)/g)];
            if (amounts.length === 0) {
                throw new Error(`Price not found for cart product "${productName}"`);
            }
            return Number(amounts[amounts.length - 1][1].replace(/,/g, ''));
        }

        await this.productPrice.waitFor({ state: 'visible' });
        const priceText = await this.productPrice.innerText();
        const match = priceText.match(/₹\s*([\d,]+)/);
        if (!match) {
            throw new Error(`Product price was not found for "${this.currentProductName || 'current product'}"`);
        }

        const price = Number(match[1].replace(/,/g, ''));
        const name = (this.currentProductName || '').toLowerCase();
        if (name.includes('iphone')) this.productPrices.iphone = price;
        if (name.includes('book4')) this.productPrices.book4 = price;
        if (name.includes('s25')) this.productPrices.s25 = price;
        return price;
    }

    async addToCart() {
        const buttonVisible = await this.addToCartButton.isVisible().catch(() => false);
        const buttonEnabled = buttonVisible
            && await this.addToCartButton.isEnabled().catch(() => true);
        const unavailable = await this.unavailableMessage.isVisible().catch(() => false);
        if (!buttonVisible || !buttonEnabled || unavailable) {
            console.log(`[Cart Management] Add to Cart is unavailable for "${this.currentProductName}".`);
            return false;
        }

        await this.addToCartButton.click();
        console.log(`[Cart Management] Added "${this.currentProductName}" to the cart.`);
        return true;
    }

    async openCart() {
        if (!/\/viewcart(?:\?|$)/i.test(this.page.url())) {
            await this.cartIcon.waitFor({ state: 'visible' });
            await this.cartIcon.click();
            await this.page.waitForURL(/\/viewcart(?:\?|$)/i);
        }
        await expect(this.itemLinks.first().or(this.emptyCartMessage)).toBeVisible();
        this.bindLocators(this.page);
    }

    async openCartFromHeader() {
        if (!/\/viewcart(?:\?|$)/i.test(this.page.url())) {
            await expect(this.cartIcon).toBeVisible();
            await this.cartIcon.click();
            await this.page.waitForURL(/\/viewcart(?:\?|$)/i);
        }
        await expect(this.priceDetailsSection).toBeVisible();
        this.bindLocators(this.page);
    }

    async getCartTotalAmount() {
        await expect(this.priceDetailsSection).toBeVisible();
        const bodyText = await this.page.locator('body').innerText();
        const match = bodyText.match(/Total Amount\s*₹\s*([\d,]+)/i);
        if (!match) {
            throw new Error('Total Amount not found in the cart Price Details section');
        }
        return Number(match[1].replace(/,/g, ''));
    }

    getCartRow(productName) {
        return this.page.getByText(productName, { exact: false }).first()
            .locator(
                'xpath=ancestor::*[.//*[contains(normalize-space(), "Qty:")] and .//*[normalize-space()="Remove"]][1]'
            );
    }

    async removeProductFromCart(productName) {
        const row = this.getCartRow(productName);
        await expect(row).toBeVisible();

        const removalSnapshot = {
            productName,
            totalBefore: await this.getCartTotalAmount(),
            itemCountBefore: await this.getCartItemCount()
        };
        const rowRemoveButton = row.getByText('Remove', { exact: true }).first();
        const removeCountBeforeClick = await this.removeButton.count();
        await rowRemoveButton.click();

        await expect.poll(async () => {
            return await this.removeButton.count() > removeCountBeforeClick
                || !await row.isVisible().catch(() => false);
        }).toBe(true);

        if (await this.removeButton.count() > removeCountBeforeClick) {
            await this.removeButton.last().click();
        }

        await row.waitFor({ state: 'hidden' });
        this.lastCartRemoval = removalSnapshot;
    }

    async validateProductRemoved(productName) {
        await this.getCartRow(productName).waitFor({ state: 'hidden' });
        return true;
    }

    async validateTotalReduced(previousTotal) {
        return (await this.getCartTotalAmount()) < previousTotal;
    }

    async getCartItems() {
        return (await this.itemLinks.allTextContents())
            .map((text) => text.trim())
            .filter(Boolean);
    }

    async getCartProductPrice(productName) {
        return this.getProductPrice(productName);
    }

    async getCartSubtotal() {
        return this.getTotalAmount();
    }

    async removeProduct(productName) {
        await this.removeItem(productName);
    }

    async cancelRemoveProduct(productName) {
        const item = this.itemWithText(productName);
        const row = this.itemRow(productName);
        const rowRemoveButton = row.getByText('Remove', { exact: true }).first();
        const cancelWasVisible = await this.cancelRemoveButton.isVisible().catch(() => false);
        await expect(rowRemoveButton).toBeVisible();
        await rowRemoveButton.click();

        await expect.poll(async () => {
            return await this.cancelRemoveButton.isVisible().catch(() => false)
                || !await item.isVisible().catch(() => false);
        }).toBe(true);

        if (!cancelWasVisible && await this.cancelRemoveButton.isVisible().catch(() => false)) {
            await this.cancelRemoveButton.click();
        }
        await expect(item).toBeVisible();
    }

    async addSameProductAgain(productName) {
        const eligible = await this.openFirstEligibleProduct(productName);
        if (!eligible) return false;
        const added = await this.addToCart();
        if (added) await this.openCart();
        return added;
    }

    async getProductQuantity(productName) {
        const rowText = await this.itemRow(productName).innerText();
        const quantityMatch = rowText.match(/(?:Qty:\s*|Quantity\s*:?\s*)(\d+)/i)
            || rowText.match(/-\s*(\d+)\s*\+/);
        if (quantityMatch) return Number(quantityMatch[1]);

        const matchingLinks = this.itemLinks.filter({ hasText: productName });
        const count = await matchingLinks.count();
        if (count === 0) return 0;
        if (count > 1) return count;
        return 1;
    }

    async verifyProductPresent(productName) {
        return this.isProductInCart(productName);
    }

    async verifyProductRemoved(productName) {
        return !(await this.isProductInCart(productName));
    }

    async verifyRemovalCancelled(productName) {
        return this.isProductInCart(productName);
    }

    async verifyCartPriceReduced(previousTotal) {
        return (await this.getCartSubtotal()) < previousTotal;
    }

    async verifyCartPriceNotChanged(previousTotal) {
        return (await this.getCartSubtotal()) === previousTotal;
    }

    async openIfNeeded(cartPath) {
        if (!this.page.url().includes('/viewcart')) {
            await this.page.goto(cartPath, { waitUntil: 'domcontentloaded' });
        }
        await this.placeOrderButton.waitFor({ state: 'visible', timeout: 15000 });
    }

    async open(cartPath) {
        await this.page.goto(cartPath, { waitUntil: 'domcontentloaded' });
        await this.page.waitForLoadState('domcontentloaded');
    }

    itemWithText(text) {
        return this.itemLinks.filter({ hasText: text }).first();
    }

    itemRow(text) {
        return this.itemWithText(text)
            .locator('xpath=ancestor::*[.//*[normalize-space()="Remove"]][1]');
    }

    async getMatchingCartItemCount(productNames) {
        let count = 0;
        for (const productName of productNames) {
            if (await this.itemWithText(productName).count()) {
                count++;
            }
        }
        return count;
    }

    async removeItem(productName) {
        const cartPageActive = /\/viewcart(?:\?|$)/i.test(this.page.url());
        const removalSnapshot = cartPageActive
            ? {
                productName,
                totalBefore: await this.getTotalAmount(),
                itemCountBefore: await this.getCartItemCount()
            }
            : null;
        const row = this.itemRow(productName);
        const rowRemoveButton = row.getByText('Remove', { exact: true });

        await rowRemoveButton.waitFor({ state: 'visible', timeout: 15000 });
        const removeCountBeforeClick = await this.removeButton.count();
        await rowRemoveButton.click();

        if (await this.removeButton.count() > removeCountBeforeClick) {
            await this.removeButton.last().click();
        }

        await this.itemWithText(productName).waitFor({
            state: 'hidden',
            timeout: 15000
        });

        if (removalSnapshot) {
            this.lastRemoval = removalSnapshot;
            this.currentProduct = null;
        }
    }

    async removeFirstItem() {
        await this.removeButton.first().waitFor({ state: 'visible', timeout: 15000 });
        await this.removeButton.first().click();

        const confirmationRemove = this.removeButton.last();
        await confirmationRemove.waitFor({ state: 'visible', timeout: 10000 });
        await confirmationRemove.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async getCartItemCount() {
        return await this.quantityLabels.count();
    }

async getVisibleCartItems() {
    return await this.itemLinks.allTextContents();
}

async isProductInCart(productName) {
    return await this.itemWithText(productName)
        .isVisible()
        .catch(() => false);
}

async getTotalAmount() {
    const body = await this.page.locator('body').innerText();

    const match = body.match(
        /Total Amount\s*₹\s*([\d,]+)/i
    );

    if (!match) {
        throw new Error(
            'Total Amount not found'
        );
    }

    return Number(
        match[1].replace(/,/g, '')
    );
}

    async openOrderSummaryForProduct(searchTerm) {
        const { homePage, openProductPage, orderData } = this.cartFlow;
        if (!homePage || !openProductPage || !orderData) {
            throw new Error('Cart flow dependencies are required to open Order Summary');
        }

        if (this.currentProduct === searchTerm && this.orderSummary) {
            const summaryVisible = await this.orderSummary.deliverTo
                .isVisible()
                .catch(() => false);

            if (summaryVisible) {
                console.log(
                    `[Cart Management] Reusing Order Summary for "${searchTerm}"; skipping another search.`
                );
                this.page = this.orderSummary.page;
                this.bindLocators(this.page);
                return true;
            }
        }

        await homePage.navigateToHome();

        this.productSearchCounts.set(
            searchTerm,
            (this.productSearchCounts.get(searchTerm) || 0) + 1
        );
        console.log(`[Cart Management] Searching once for "${searchTerm}".`);
        const productPage = await openProductPage(this.page, searchTerm);
        const unavailableMessage = productPage.page
            .getByText(/notify me|out of stock/i)
            .first();

        let buyNowAvailable = true;
        try {
            await productPage.buyNowButton.waitFor({
                state: 'visible',
                timeout: orderData.login.promptTimeoutMs
            });
        } catch (error) {
            if (error.name !== 'TimeoutError') {
                throw error;
            }
            buyNowAvailable = false;
        }

        if (!buyNowAvailable || await unavailableMessage.isVisible()) {
            this.availableProducts.delete(searchTerm);
            console.log(
                `[Cart Management] "${searchTerm}" is unavailable for Buy Now; its product validations will be skipped.`
            );
            return false;
        }

        this.orderSummary = new OrderSummaryPage(productPage.page);
        await expect(productPage.buyNowButton).toBeEnabled();
        await productPage.buyNowButton.click();

        const summaryOpened = await this.orderSummary.deliverTo
            .waitFor({
                state: 'visible',
                timeout: 5000
            })
            .then(() => true)
            .catch((error) => {
                if (error.name !== 'TimeoutError') {
                    throw error;
                }
                return false;
            });

        if (!summaryOpened) {
            const loginPrompt = productPage.page.getByRole('textbox', {
                name: /phone number|mobile/i
            });
            const loginPromptVisible = await loginPrompt.isVisible();
            const buyNowStillVisible = await productPage.buyNowButton.isVisible();

            if (!loginPromptVisible && buyNowStillVisible) {
                console.log(`[Cart Management] Retrying Buy Now once for "${searchTerm}".`);
                await productPage.buyNowButton.click();
            }
        }

        await this.orderSummary.waitForOrderSummaryPage(
            orderData.login.otpPageTimeoutMs
        );
        await this.orderSummary.waitForLoaded();
        this.page = this.orderSummary.page;
        this.bindLocators(this.page);
        this.currentProduct = searchTerm;
        this.availableProducts.add(searchTerm);
        return true;
    }

    async removeOrderSummaryItem(productName) {
        await this.orderSummary.removeItem(productName);
        this.currentProduct = null;
    }

    isProductAvailable(searchTerm) {
        return this.availableProducts.has(searchTerm);
    }

    getProductSearchCount(searchTerm) {
        return this.productSearchCounts.get(searchTerm) || 0;
    }

    async getCurrentTotalOrZero() {
        const details = await this.orderSummary.getPriceDetails();
        return details.total ?? 0;
    }

    async removeAvailableProductsSequentially(productNames) {
        let removedCount = 0;

        for (const productName of productNames) {
            await this.openOrderSummaryForProduct(productName);
            if (!this.isProductAvailable(productName)) continue;

            const countBefore = await this.orderSummary.getCartItemCount();
            expect(countBefore).toBeGreaterThan(0);

            await this.removeOrderSummaryItem(productName);
            await expect.poll(() => this.orderSummary.getCartItemCount())
                .toBeLessThan(countBefore);
            removedCount++;
        }

        return removedCount;
    }

    async openCartAfterBuyNow(productName) {
        const cartAlreadyContainsProduct =
            /\/viewcart(?:\?|$)/i.test(this.page.url()) &&
            await this.isProductInCart(productName);
        if (!cartAlreadyContainsProduct) {
            const available = await this.openOrderSummaryForProduct(productName);
            if (!available) return false;
        }

        if (!/\/viewcart(?:\?|$)/i.test(this.page.url())) {
            await expect(this.headerCartLink).toBeVisible();
            await this.headerCartLink.click();
            await this.page.waitForURL(/\/viewcart(?:\?|$)/i);
        }

        await expect(this.itemLinks.first().or(this.emptyCartMessage))
            .toBeVisible();
        this.bindLocators(this.page);
        this.currentProduct = null;
        return true;
    }
}

module.exports = CartPage;
