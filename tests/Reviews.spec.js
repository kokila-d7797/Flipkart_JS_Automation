require('dotenv').config();
const { test, expect } = require('../Fixtures/flipkart');
const ReviewsPage = require('../pages/ReviewsPage');
const testData = require('../testdata/ReviewsTestData');

test.describe('Flipkart - Reviews & Ratings Module', () => {
    test.setTimeout(10 * 60 * 1000);

    let page;
    let accountPage;
    let reviewsPage;

    test.beforeAll(async ({ accountSession }) => {
        ({ page, accountPage } = accountSession);
        reviewsPage = new ReviewsPage(page, testData);
    });

    test.beforeEach(async () => {
        await accountPage.openAccountPage(process.env.FLIPKART_ACCOUNT_URL);
        await accountPage.verifySidebarSections();
        await accountPage.navigateToMenuItem(
            reviewsPage.reviewsMenu,
            testData.urlPatterns.reviews
        );
        await expect(reviewsPage.noReviewsHeading).toBeVisible();
    });

    test('REVIEW_01 - Navigate to Reviews', async () => {
        await expect(reviewsPage.noReviewsHeading).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.reviews);
    });
    

    test('REVIEW_02 - Menu highlighted', async () => {
        await expect(reviewsPage.reviewsMenu).toHaveText(testData.menuText);
        await expect(await reviewsPage.verifyReviewsMenuHighlighted()).toBeVisible();
    });

    test('REVIEW_03 - Illustration displayed', async () => {
        const illustration = await reviewsPage.verifyEmptyStateIllustration();
        await expect(illustration.first()).toBeVisible();
        expect(await illustration.count()).toBeGreaterThan(0);
    });

    test('REVIEW_04 - No Reviews heading displayed', async () => {
        await expect(await reviewsPage.verifyNoReviewsHeading()).toBeVisible();
        await expect(reviewsPage.noReviewsHeading).toHaveText(testData.validation.nonEmptyText);
        await expect(reviewsPage.noReviewsHeading).toHaveText(testData.content.noReviewsHeading);
    });

    test('REVIEW_05 - Supporting message displayed', async () => {
        await expect(await reviewsPage.verifyNoReviewsMessage()).toBeVisible();
        await expect(reviewsPage.noReviewsMessage).toHaveText(testData.validation.nonEmptyText);
        await expect(reviewsPage.noReviewsMessage).toHaveText(testData.content.noReviewsMessage);
    });

    test('REVIEW_06 - Heading and message displayed', async () => {
        const emptyState = await reviewsPage.verifyHeadingAndMessageDisplayed();
        await expect(emptyState.heading).toBeVisible();
        await expect(emptyState.message).toBeVisible();
        await expect(emptyState.heading).toHaveText(testData.validation.nonEmptyText);
        await expect(emptyState.message).toHaveText(testData.validation.nonEmptyText);
        await expect(emptyState.heading).toHaveCount(1);
        await expect(emptyState.message).toHaveCount(1);
    });

    test('REVIEW_07 - No review cards displayed', async () => {
        expect(await reviewsPage.verifyNoReviewCards())
            .toBe(testData.expected.emptyReviewCount);
    });

    test('REVIEW_08 - No ratings displayed', async () => {
        expect(await reviewsPage.verifyNoRatingInformation())
            .toBe(testData.expected.emptyReviewCount);
    });

    test('REVIEW_09 - Refresh maintains empty state', async () => {
        const emptyState = await reviewsPage.verifyRefreshMaintainsEmptyState();
        await expect(emptyState.heading).toBeVisible();
        await expect(emptyState.message).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.reviews);
    });

    test('REVIEW_10 - Navigate away and return', async () => {
        await reviewsPage.navigateAwayAndReturn(
            accountPage,
            process.env.FLIPKART_ACCOUNT_URL,
            testData.urlPatterns.reviews
        );
        await expect(page).toHaveURL(testData.urlPatterns.reviews);
        await expect(reviewsPage.noReviewsHeading).toBeVisible();
    });

    test('REVIEW_11 - Heading not missing', async () => {
        await expect(reviewsPage.noReviewsHeading).toBeVisible();
        await expect(reviewsPage.noReviewsHeading).toHaveText(testData.validation.nonEmptyText);
    });

    test('REVIEW_12 - Message not missing', async () => {
        await expect(reviewsPage.noReviewsMessage).toBeVisible();
        await expect(reviewsPage.noReviewsMessage).toHaveText(testData.validation.nonEmptyText);
    });

    test('REVIEW_13 - No incorrect reviews displayed', async () => {
        expect(await reviewsPage.verifyNoReviewCards())
            .toBe(testData.expected.emptyReviewCount);
    });

    test('REVIEW_14 - Single illustration only', async () => {
        expect(await reviewsPage.verifySingleIllustration())
            .toBe(testData.expected.illustrationCount);
    });

    test('REVIEW_15 - Loading spinner not stuck', async () => {
        expect(await reviewsPage.verifyNoLoadingIndicator())
            .toBe(testData.expected.loadingCount);
    });

    test('REVIEW_16 - No application error visible', async () => {
        expect(await reviewsPage.verifyNoApplicationError())
            .toBe(testData.expected.errorCount);
    });
});
