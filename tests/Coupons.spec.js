require('dotenv').config();
const { test, expect } = require('../Fixtures/flipkart');
const CouponPage = require('../pages/CouponPage');
const testData = require('../testdata/CouponTestData');

test.describe('Flipkart - My Coupons Module', { mode: 'serial' }, () => {
    test.setTimeout(10 * 60 * 1000);
    let page;
    let accountPage;
    let couponPage;

    test.beforeAll(async ({ accountSession }) => {
        ({ page, accountPage } = accountSession);
        couponPage = new CouponPage(page, testData);
    });

    test.beforeEach(async () => {
    await page.goto(process.env.FLIPKART_ACCOUNT_URL, {
        waitUntil: 'domcontentloaded'
    });
    await accountPage.verifySidebarSections();
    await accountPage.navigateToMenuItem(
        couponPage.myCouponsMenu,
        testData.urlPatterns.myCoupons
    );
    await expect(couponPage.couponPageHeading).toBeVisible();
    });

    test('COUPON_01 - Verify user can navigate to My Coupons from My Account', async () => {
        await expect(couponPage.myCouponsMenu).toHaveText(testData.menuText);
        await expect(await couponPage.verifyCouponPageDisplayed()).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.myCoupons);
    });

    test('COUPON_02 - Verify Available Coupons section displayed', async () => {
        await expect(await couponPage.verifyAvailableCouponSection()).toBeVisible();
        await expect(await couponPage.verifyAvailableCouponSection())
            .toHaveText(testData.couponContent.availableCouponsHeading);
    });

    test('COUPON_03 - Verify coupon title, description and validity date displayed', async () => {
        const couponDetails = await couponPage.verifyCouponDetailsDisplayed();
        expect(couponDetails.length).toBeGreaterThan(0);
        for (const coupon of couponDetails) {
            await expect(coupon.card).toBeVisible();
            await expect(coupon.title).toHaveText(testData.validation.nonEmptyText);
            await expect(coupon.description).toHaveText(testData.validation.nonEmptyText);
            await expect(coupon.validityDate).toHaveText(testData.validation.nonEmptyText);
        }
    });

    test('COUPON_04 - Verify multiple coupon cards displayed', async () => {
        const couponCount = await couponPage.verifyMultipleCouponsDisplayed();
        expect(couponCount).toBeGreaterThan(1);
    });

    test('COUPON_05 - Verify View T&C navigation', async () => {
        const viewTCLink = await couponPage.verifyViewTCLinksVisible();
        await expect(viewTCLink).toBeVisible();
        await expect(viewTCLink).toHaveText(testData.couponContent.viewTCText);
        const termsModal = await couponPage.openCouponTerms(0);
        await expect(termsModal).toBeVisible();
        await couponPage.scrollTermsAndConditions();
        await couponPage.closeTermsModal();
    });

    test('COUPON_06 - Verify T&C belongs to selected coupon', async () => {
    const titles = await couponPage.getCouponTitles(
        couponPage.availableCouponCards
    );
    expect(titles.length).toBeGreaterThan(1);
    const termsModal = await couponPage.openCouponTerms(1);
    await expect(termsModal).toBeVisible();
    const selectedCoupon = await couponPage.verifyTermsForSelectedCoupon(1);
    expect(selectedCoupon.index).toBe(1);
    expect(selectedCoupon.title).toBe(titles[1]);
    await couponPage.closeTermsModal();
    });


    test('COUPON_07 - Verify View More loads additional coupons', async () => {
        await expect(couponPage.viewMoreButton).toBeVisible();
        const previousCount = await couponPage.clickViewMoreCoupons();
        await expect.poll(() => couponPage.allCouponCards.count())
            .toBeGreaterThan(previousCount);
        const result = await couponPage.verifyAdditionalCouponsLoaded(previousCount);
        expect(result.currentCount).toBeGreaterThan(result.previousCount);
    });

    test('COUPON_08 - Verify loaded coupons are not duplicated', async () => {
        await expect(couponPage.viewMoreButton).toBeVisible();
        const previousCount = await couponPage.clickViewMoreCoupons();
        await expect.poll(() => couponPage.allCouponCards.count())
            .toBeGreaterThan(previousCount);
        const { titles, ids } = await couponPage.verifyCouponsNotDuplicated();
        expect(new Set(ids).size).toBe(ids.length);
    });

    test('COUPON_09 - Verify Upcoming Coupons section displayed', async () => {
        await expect(await couponPage.verifyUpcomingCouponSection()).toBeVisible();
        await expect(await couponPage.verifyUpcomingCouponSection())
            .toHaveText(testData.couponContent.upcomingCouponsHeading);
    });

    test('COUPON_10 - Verify Upcoming Coupon details displayed', async () => {
    const couponCount = await couponPage.getUpcomingCouponCount();
    expect(couponCount).toBeGreaterThan(0);
    const couponDetails = await couponPage.verifyCouponDetailsDisplayed(
        couponPage.upcomingCouponCards
    );
    expect(couponDetails.length).toBeGreaterThan(0);
    for (const coupon of couponDetails) {
    await expect(coupon.card).toBeVisible();
    }
    });

    test('COUPON_11 - Verify Expired Coupons section displayed', async () => {
    const expiredSection = await couponPage.verifyExpiredCouponSection();
    test.skip(
        (await expiredSection.count()) === 0,
        'No Expired Coupons section available for this account.'
    );
    await expect(expiredSection).toBeVisible();
    await expect(expiredSection)
        .toHaveText(testData.couponContent.expiredCouponsHeading);
    });

    test('COUPON_12 - Verify Expired Coupons separated from Available Coupons', async () => {
    const expiredSection = await couponPage.verifyExpiredCouponSection();
    test.skip(
        (await expiredSection.count()) === 0,
        'No Expired Coupons section available for this account.'
    );
    await expect(await couponPage.verifyAvailableCouponSection()).toBeVisible();
    await expect(expiredSection).toBeVisible();
    expect(await couponPage.getExpiredCouponCount()).toBeGreaterThan(0);
    });

    test('COUPON_13 - Verify Expired Coupons not listed under Available Coupons', async () => {
    const expiredCount = await couponPage.getExpiredCouponCount();
    test.skip(
        expiredCount === 0,
        'No Expired Coupons available for this account.'
    );
    const overlappingTitles =
        await couponPage.verifyExpiredCouponsNotUnderAvailable();
    expect(overlappingTitles).toEqual([]);
    });

    test('COUPON_14 - Verify repeated View More clicks do not create duplicates', async () => {
        let clickCount = 0;
        while (clickCount < 2 && await couponPage.viewMoreButton.isVisible()) {
            const previousCount = await couponPage.clickViewMoreCoupons();
            await expect.poll(() => couponPage.allCouponCards.count())
                .toBeGreaterThan(previousCount);
            clickCount += 1;
        }
        expect(clickCount).toBeGreaterThan(0);
        const { titles, ids } = await couponPage.verifyCouponsNotDuplicated();
        expect(new Set(ids).size).toBe(ids.length);
    });

    test('COUPON_15 - Verify incorrect coupon T&C not opened', async () => {
    const titles = await couponPage.getCouponTitles(
        couponPage.availableCouponCards
    );
    expect(titles.length).toBeGreaterThan(1);
    const termsModal = await couponPage.openCouponTerms(1);
    await expect(termsModal).toBeVisible();
    await couponPage.scrollTermsAndConditions();
    const selectedCoupon = await couponPage.verifyTermsForSelectedCoupon(1);
    expect(selectedCoupon.title).toBe(titles[1]);
    await couponPage.closeTermsModal();
    });

    test('COUPON_16 - Verify Empty State message displayed when no coupons exist', async () => {
        test.skip(
            (await couponPage.allCouponCards.count()) > 0,
            'The empty-state scenario requires an account with no coupons.'
        );
        await expect(couponPage.emptyCouponMessage).toBeVisible();
        await expect(couponPage.emptyCouponMessage)
            .toHaveText(testData.couponContent.emptyCouponsMessage);
    });

    test('COUPON_17 - Verify expired coupons cannot be used as active coupons', async () => {
    const expiredCount = await couponPage.getExpiredCouponCount();
    test.skip(
        expiredCount === 0,
        'No Expired Coupons available for this account.'
    );
    expect(expiredCount).toBeGreaterThan(0);
    await expect(await couponPage.verifyExpiredCouponSection())
        .toHaveText(testData.couponContent.expiredCouponsHeading);
    expect(await couponPage.verifyExpiredCouponsNotUnderAvailable()).toEqual([]);
    });

    test('COUPON_18 - Verify coupon data persists after refresh', async () => {
        const snapshot = await couponPage.refreshAndVerifyCouponsPersist();
        await expect(couponPage.couponPageHeading).toBeVisible();
        await expect.poll(() => couponPage.allCouponCards.count()).toBe(snapshot.count);
        expect(await couponPage.getCouponTitles()).toEqual(snapshot.titles);
    });
});
