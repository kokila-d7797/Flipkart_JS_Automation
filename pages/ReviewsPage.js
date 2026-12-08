class ReviewsPage {
    constructor(page, testData) {
        this.page = page;
        this.testData = testData;
        this.reviewsMenu = page.locator('a[href="/account/reviews"]');
        this.reviewsMenuHighlighted = page.getByText('My Reviews & Ratings', { exact: true });
        this.reviewsHeading = page.getByRole('heading', {
            name: testData.pageHeadings.reviews,
            exact: true
        });
        this.noReviewsHeading = page.getByText(testData.content.noReviewsHeading, { exact: true });
        this.noReviewsMessage = page.getByText(testData.content.noReviewsMessage, { exact: true });
        this.emptyStateContainer = this.noReviewsHeading.locator(
            'xpath=ancestor::*[self::section or self::div][.//img][1]'
        );
        this.emptyStateIllustration = this.emptyStateContainer.locator('img, svg');
        this.reviewCards = page.locator('[data-testid*="review"], .review-card');
        this.ratingStars = page.locator('[aria-label*="rating"], .rating');
        this.loadingIndicator = page.locator('[class*="loading"], [data-testid*="loader"]');
        this.visibleLoadingIndicator = page.locator(
            '[class*="loading"]:visible, [data-testid*="loader"]:visible'
        );
        this.errorMessage = page.getByText(testData.validation.errorPattern);
    }

    verifyReviewPageOpened() {
    return this.noReviewsHeading;
    }

    async verifyReviewsMenuHighlighted() {
        return this.reviewsMenuHighlighted;
    }

    async verifyEmptyStateIllustration() {
        return this.emptyStateIllustration;
    }

    async verifyNoReviewsHeading() {
        return this.noReviewsHeading;
    }

    async verifyNoReviewsMessage() {
        return this.noReviewsMessage;
    }

    async verifyHeadingAndMessageDisplayed() {
        return { heading: this.noReviewsHeading, message: this.noReviewsMessage };
    }

    async verifyNoReviewCards() {
        return this.reviewCards.count();
    }

    async verifyNoRatingInformation() {
        return this.ratingStars.count();
    }

    async verifyRefreshMaintainsEmptyState() {
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        return { heading: this.noReviewsHeading, message: this.noReviewsMessage };
    }

    async navigateAwayAndReturn(accountPage, accountUrl, reviewsUrl) {
        await accountPage.openAccountPage(accountUrl);
        await accountPage.navigateToMenuItem(this.reviewsMenu, reviewsUrl);
    }

    async verifySingleIllustration() {
        return this.emptyStateIllustration.count();
    }

    async verifyNoLoadingIndicator() {
        return this.visibleLoadingIndicator.count();
    }

    async verifyNoApplicationError() {
        return this.errorMessage.count();
    }
}

module.exports = ReviewsPage;
