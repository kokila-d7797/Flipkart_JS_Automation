class NotificationsPage {
    constructor(page, testData) {
        this.page = page;
        this.testData = testData;
        this.notificationsMenu = page.locator('a[href="/notifications"]');
        this.notificationsMenuHighlighted = page.locator('div.aHEnsO.POpXL2');
        this.allCaughtUpHeading = page.getByText(testData.content.allCaughtUpHeading, {
            exact: true
        });
        this.noNotificationsMessage = page.getByText(testData.content.noNotificationsMessage);
        this.emptyStateContainer = this.allCaughtUpHeading.locator(
            'xpath=ancestor::*[self::section or self::div][.//img][1]'
        );
        this.notificationIllustration = this.emptyStateContainer.locator('img');
        this.notificationCards = page.locator(
            '[data-testid*="notification"], .notification-card'
        );
        this.loadingIndicator = page.locator('[class*="loading"], [data-testid*="loader"]');
        this.visibleLoadingIndicator = page.locator(
            '[class*="loading"]:visible, [data-testid*="loader"]:visible'
        );
        this.errorMessage = page.getByText(testData.validation.errorPattern);
    }

    async verifyNotificationsOpened() {
        return this.allCaughtUpHeading;
    }

    async verifyNotificationsMenuHighlighted() {
        return this.notificationsMenuHighlighted;
    }

    async verifyNotificationIllustration() {
        return this.notificationIllustration;
    }

    async verifyAllCaughtUpHeading() {
        return this.allCaughtUpHeading;
    }

    async verifyNoNotificationsMessage() {
        return this.noNotificationsMessage;
    }

    async verifyHeadingAndMessageDisplayed() {
        return { heading: this.allCaughtUpHeading, message: this.noNotificationsMessage };
    }

    async verifyNoNotificationRecords() {
        return this.notificationCards.count();
    }

    async verifyRefreshMaintainsEmptyState() {
        await this.page.reload({ waitUntil: 'domcontentloaded' });
        return { heading: this.allCaughtUpHeading, message: this.noNotificationsMessage };
    }

    async navigateAwayAndReturn(accountPage, accountUrl, notificationsUrl) {
        await accountPage.openAccountPage(accountUrl);
        await accountPage.navigateToMenuItem(this.notificationsMenu, notificationsUrl);
    }

    async verifySingleIllustration() {
        return this.notificationIllustration.count();
    }

    async verifyNoLoadingIndicator() {
        return this.visibleLoadingIndicator.count();
    }

    async verifyNoApplicationError() {
        return this.errorMessage.count();
    }
}

module.exports = NotificationsPage;
