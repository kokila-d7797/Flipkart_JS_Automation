require('dotenv').config();
const { test, expect } = require('../Fixtures/flipkart');
const NotificationsPage = require('../pages/NotificationsPage');
const testData = require('../testdata/NotificationsTestData');

test.describe.configure({ mode: 'serial' });

test.describe('Flipkart - Notifications Module', () => {
    test.setTimeout(10 * 60 * 1000);

    let page;
    let accountPage;
    let notificationsPage;

    test.beforeAll(async ({ accountSession }) => {
        ({ page, accountPage } = accountSession);
        notificationsPage = new NotificationsPage(page, testData);
    });

    test.beforeEach(async () => {
        await accountPage.openAccountPage(process.env.FLIPKART_ACCOUNT_URL);
        await accountPage.verifySidebarSections();
        await accountPage.navigateToMenuItem(
            notificationsPage.notificationsMenu,
            testData.urlPatterns.notifications
        );
        await expect(notificationsPage.allCaughtUpHeading).toBeVisible();
    });

    test('NOTIFY_01 - Navigate to Notifications', async () => {
        await expect(await notificationsPage.verifyNotificationsOpened()).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.notifications);
    });

    test('NOTIFY_02 - Menu highlighted', async () => {
        await expect(notificationsPage.notificationsMenu).toHaveText(testData.menuText);
        await expect(await notificationsPage.verifyNotificationsMenuHighlighted()).toBeVisible();
    });

    test('NOTIFY_03 - Illustration displayed', async () => {
        const illustration = await notificationsPage.verifyNotificationIllustration();
        await expect(illustration.first()).toBeVisible();
        expect(await illustration.count()).toBeGreaterThan(0);
    });

    test('NOTIFY_04 - All caught up displayed', async () => {
        await expect(await notificationsPage.verifyAllCaughtUpHeading()).toBeVisible();
        await expect(notificationsPage.allCaughtUpHeading)
            .toHaveText(testData.validation.nonEmptyText);
        await expect(notificationsPage.allCaughtUpHeading)
            .toHaveText(testData.content.allCaughtUpHeading);
    });

    test('NOTIFY_05 - No notifications message displayed', async () => {
        await expect(await notificationsPage.verifyNoNotificationsMessage()).toBeVisible();
        await expect(notificationsPage.noNotificationsMessage)
            .toHaveText(testData.validation.nonEmptyText);
        await expect(notificationsPage.noNotificationsMessage)
            .toHaveText(testData.content.noNotificationsMessage);
    });

    test('NOTIFY_06 - Heading and message displayed', async () => {
        const emptyState = await notificationsPage.verifyHeadingAndMessageDisplayed();
        await expect(emptyState.heading).toBeVisible();
        await expect(emptyState.message).toBeVisible();
        await expect(emptyState.heading).toHaveText(testData.validation.nonEmptyText);
        await expect(emptyState.message).toHaveText(testData.validation.nonEmptyText);
        await expect(emptyState.heading).toHaveCount(1);
        await expect(emptyState.message).toHaveCount(1);
    });

    test('NOTIFY_07 - Notification list empty', async () => {
        expect(await notificationsPage.verifyNoNotificationRecords())
            .toBe(testData.expected.emptyNotificationCount);
    });

    test('NOTIFY_08 - Refresh maintains empty state', async () => {
        const emptyState = await notificationsPage.verifyRefreshMaintainsEmptyState();
        await expect(emptyState.heading).toBeVisible();
        await expect(emptyState.message).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.notifications);
    });

    test('NOTIFY_09 - Navigate away and back', async () => {
        await notificationsPage.navigateAwayAndReturn(
            accountPage,
            process.env.FLIPKART_ACCOUNT_URL,
            testData.urlPatterns.notifications
        );
        await expect(page).toHaveURL(testData.urlPatterns.notifications);
        await expect(notificationsPage.allCaughtUpHeading).toBeVisible();
    });

    test('NOTIFY_10 - Empty state displayed automatically', async () => {
        await expect(notificationsPage.allCaughtUpHeading).toBeVisible();
        await expect(notificationsPage.noNotificationsMessage).toBeVisible();
    });

    test('NOTIFY_11 - Heading not missing', async () => {
        await expect(notificationsPage.allCaughtUpHeading).toBeVisible();
        await expect(notificationsPage.allCaughtUpHeading)
            .toHaveText(testData.validation.nonEmptyText);
    });

    test('NOTIFY_12 - Message not missing', async () => {
        await expect(notificationsPage.noNotificationsMessage).toBeVisible();
        await expect(notificationsPage.noNotificationsMessage)
            .toHaveText(testData.validation.nonEmptyText);
    });

    test('NOTIFY_13 - No unexpected notifications', async () => {
        expect(await notificationsPage.verifyNoNotificationRecords())
            .toBe(testData.expected.emptyNotificationCount);
    });

    test('NOTIFY_14 - Single illustration only', async () => {
        expect(await notificationsPage.verifySingleIllustration())
            .toBe(testData.expected.illustrationCount);
    });

    test('NOTIFY_15 - Page not stuck loading', async () => {
        expect(await notificationsPage.verifyNoLoadingIndicator())
            .toBe(testData.expected.loadingCount);
    });

    test('NOTIFY_16 - No application error visible', async () => {
        expect(await notificationsPage.verifyNoApplicationError())
            .toBe(testData.expected.errorCount);
    });
});