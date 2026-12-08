require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { expect } = require('@playwright/test');
const LoginPage = require('../../pages/LoginPage');
const MyAccountPage = require('../../pages/MyAccountPage');
const { getMobile } = require('../../config/env');

async function createAuthenticatedAccountSession(
    context,
    {
        authStatePath,
        hasSavedAuthState = false
    }
) {
    if (!process.env.FLIPKART_ACCOUNT_URL) {
        throw new Error('FLIPKART_ACCOUNT_URL must be set to authenticate the account session.');
    }
    if (!authStatePath) {
        throw new Error('An authStatePath is required to save the account session.');
    }

    const page = await context.newPage();
    const loginPage = new LoginPage(page);
    const accountPage = new MyAccountPage(page);

    await page.goto(process.env.FLIPKART_ACCOUNT_URL, {
        waitUntil: 'domcontentloaded'
    });

    if (!hasSavedAuthState) {
        await loginPage.requestOtp(getMobile());
        await loginPage.completeOtpManually(
            5 * 60 * 1000,
            accountPage.myOrdersSection
        );
    } else {
        await expect(accountPage.myOrdersSection).toBeVisible({
            timeout: 5 * 60 * 1000
        });
    }

    await accountPage.verifySidebarSections();
    if (!hasSavedAuthState) {
        await fs.promises.mkdir(path.dirname(authStatePath), { recursive: true });
        await context.storageState({ path: authStatePath });
    }
    return { context, page, accountPage };
}

module.exports = { createAuthenticatedAccountSession };
