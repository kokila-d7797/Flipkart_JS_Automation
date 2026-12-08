class CouponPage {
    constructor(page, testData) {
        this.page = page;
        this.testData = testData;
        this.myCouponsMenu = page.locator('a[href="/account/rewards"]');
        this.couponPageHeading = page.getByText('Available Coupons', {exact: true});
        this.availableCouponSection = page.getByText(
            testData.couponContent.availableCouponsHeading,
            { exact: true }
        );
        this.upcomingCouponSection = page.getByText('Upcoming Coupons');
        this.upcomingCouponCards = page.locator('div').filter({ has: page.getByText('Upcoming Coupons') }).locator('div').filter({ hasText: /Valid till/i });
        this.expiredCouponSection = page.getByText(
            testData.couponContent.expiredCouponsHeading,
            { exact: true }
        );
        this.couponContainer = page.locator('div.IKaoWD.TjFGyi');
        this.availableCouponCards = this.couponContainer.locator('> div').nth(1).locator('a');
        this.allCouponCards = this.availableCouponCards;
        this.expiredCouponCards =this.couponContainer.locator('> div').nth(7).locator('> div');
        this.viewMoreButton = page.getByText(/view more/i).first();
        this.viewTCLinks = page.getByText(testData.couponContent.viewTCText, { exact: true });
        this.couponTitle = page.locator(
            '[data-testid*="coupon-title"], .coupon-title, .coupon-card h2, .coupon-card h3'
        );
        this.couponDescription = page.locator(
            '[data-testid*="coupon-description"], .coupon-description, .coupon-card p'
        );
        this.couponValidityDate = page.locator(
            '[data-testid*="validity"], .coupon-validity, .validity, .coupon-card time'
        );
        this.emptyCouponMessage = page.getByText(testData.couponContent.emptyCouponsMessage, {
            exact: true
        });
        this.termsModal = page.locator('div.m3BU2F');
        this.selectedCouponIndex = undefined;
        this.selectedCouponTitle = undefined;
    }

    async verifyCouponPageDisplayed() {
        return this.couponPageHeading;
    }

    async verifyAvailableCouponSection() {
        return this.availableCouponSection;
    }

    async verifyUpcomingCouponSection() {
        return this.upcomingCouponSection;
    }

    async verifyExpiredCouponSection() {
    for (let i = 0; i < 5; i++) {
        const section = this.page.getByText('Expired Coupons', { exact: true });
        if (await section.count()) {
            return section;
        }
        await this.page.mouse.wheel(0, 1500);
    }
    return this.page.getByText('Expired Coupons', { exact: true });
    }

    getCouponTitle(card) {
    return card.locator('div').nth(0);
    }

    getCouponDescription(card) {
    return card.locator('div').nth(2);
    }

    async getCouponValidityDate(card) {
    return card.getByText(/^Valid till/i).first();
    }

    async verifyCouponDetailsDisplayed(cards = this.availableCouponCards) {
        const couponDetails = [];
        for (let index = 0; index < await cards.count(); index += 1) {
            const card = cards.nth(index);
            couponDetails.push({
                card,
                title: this.getCouponTitle(card),
                description: card.locator('text=/\\(Valid till:/i'),
                validityDate: await this.getCouponValidityDate(card)
            });
        }
        return couponDetails;
    }

    async verifyMultipleCouponsDisplayed(cards = this.availableCouponCards) {
        return cards.count();
    }

    async verifyViewTCLinksVisible() {
        return this.viewTCLinks.first();
    }

    async openCouponTerms(index) {
    this.selectedCouponIndex = index;
    const titles = await this.getCouponTitles(
    this.availableCouponCards
    );
    this.selectedCouponTitle = titles[index];
    await this.viewTCLinks.nth(index).click();
    return this.termsModal;
    }

    async scrollTermsAndConditions() {
    await this.termsModal.hover();
    await this.page.mouse.wheel(0, 1000);
    }

    async verifyTermsModalOpened() {
    return this.termsModal;
    }

    async verifyTermsForSelectedCoupon(index) {
        return {
            index: this.selectedCouponIndex,
            title: this.selectedCouponTitle,
            expectedIndex: index
        };
    }

    async closeTermsModal() {
    await this.page.keyboard.press('Escape');
    }

    async clickViewMoreCoupons() {
        const previousCount = await this.allCouponCards.count();
        await this.viewMoreButton.click();
        return previousCount;
    }

    async verifyAdditionalCouponsLoaded(previousCount) {
        return {
            previousCount,
            currentCount: await this.allCouponCards.count()
        };
    }

    async verifyCouponsNotDuplicated(cards = this.allCouponCards) {
        const titles = await this.getCouponTitles(cards);
        const ids = await cards.evaluateAll(elements => elements
            .map(element => element.getAttribute('data-coupon-id')
                || element.getAttribute('data-id')
                || element.id)
            .filter(Boolean));
        return { titles, ids };
    }

    async verifyExpiredCouponsNotUnderAvailable() {
        const availableTitles = await this.getCouponTitles(this.availableCouponCards);
        const expiredTitles = await this.getCouponTitles(this.expiredCouponCards);
        return expiredTitles.filter(title => availableTitles.includes(title));
    }

    async refreshAndVerifyCouponsPersist() {
        const count = await this.allCouponCards.count();
        const titles = await this.getCouponTitles();
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        return { count, titles };
    }

    async getAvailableCouponCount() {
        return this.availableCouponCards.count();
    }

    async getUpcomingCouponCount() {
        return this.upcomingCouponCards.count();
    }

    async getExpiredCouponCount() {
        return this.expiredCouponCards.count();
    }

    async getCouponTitles(cards = this.allCouponCards) {
        const titles = [];
        for (let index = 0; index < await cards.count(); index += 1) {
            titles.push((await this.getCouponTitle(cards.nth(index)).innerText()).trim());
        }
        return titles;
    }
}

module.exports = CouponPage;