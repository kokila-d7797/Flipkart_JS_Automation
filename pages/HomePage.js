const BasePage = require('./BasePage');

class HomePage extends BasePage {
    constructor(page) {
        super(page);
        this.logo = page.locator('a[aria-label*="Flipkart" i], img[alt*="Flipkart" i]')
            .first()
            .or(page.getByRole('banner').first());
        this.searchBox = page.getByRole('textbox', {name: /search for products, brands and more/i}).first();
        this.loginPopupField = page.getByRole('textbox', {name: /phone number/i}).first();
        this.loginPopupCloseButton = page.getByRole('button', {name: /✕|×|close/i}).first();
        this.loginLink = page.getByRole('link', {name: /^login$/i}).first();
    }

    async navigateToHome() {
        await this.page.goto('/', {
            waitUntil: 'domcontentloaded'
        });

        await this.dismissLoginPopup();

        await this.searchBox.waitFor({ state: 'visible', timeout: 10000 })
            .catch(() => {});
    }
    
    async dismissLoginPopup() {
        const popupVisible = await this.loginPopupField
            .isVisible()
            .catch(() => false);

        if (!popupVisible) {
            return;
        }

        const closeButton = this.page.locator(
            'button:has-text("✕"), button:has-text("×"), span:has-text("✕"), span:has-text("×")'
        ).first();

        await closeButton.click({ timeout: 3000 }).catch(async () => {
            await this.page.keyboard.press('Escape');
        });

        await this.loginPopupField.waitFor({
            state: 'hidden',
            timeout: 5000
        }).catch(() => {});
    }

    async typeInSearch(query) {
        await this.searchBox.fill(query);
    }

    async validateBuyThisNowDisplayed() {
    await expect(this.page.locator('div').filter({ hasText: 'Buy this now' }).first()).toBeVisible();
}

async validateRemoveDisplayed() {
    await expect(this.page.locator('div').filter({ hasText: 'Remove' }).first()).toBeVisible();
}

async validateSaveForLaterDisplayed() {
    await expect(this.page.locator('div').filter({ hasText: 'Save for later' }).first()).toBeVisible();
}
    async clearSearch() {
        await this.searchBox.clear();
    }

    async searchFor(query) {
        await this.typeInSearch(query);
        if (!query.trim()) return;

        await this.searchBox.press('Enter');
        await this.page.waitForURL(/\/search(?:\?|$)/i);
    }

    async openLogin() {

    const popupVisible =
        await this.loginPopupField
            .isVisible()
            .catch(() => false);

    if (!popupVisible) {

        await this.loginLink.click();

        await this.loginPopupField.waitFor({
            state: 'visible'
        });
    }
}
}

module.exports = HomePage;