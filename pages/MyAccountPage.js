const { expect } = require('@playwright/test');

class MyAccountPage {
    constructor(page) {
        this.page = page;

        this.menuItems = {
            profileInformation: page.locator('a[href="/account"]').first(),
            manageAddresses: page.locator('a[href="/account/addresses"]').first(),
            panCardInformation: page.locator('a[href="/account/pancard"]').first(),
            giftCards: page.locator('a[href="/account/giftcard"]').first(),
            savedUPI: page.locator('a[href="/account/vpadetails"]').first(),
            savedCards: page.locator('a[href="/account/carddetails"]').first()
        };
        this.myOrdersSection = page.getByText('MY ORDERS', { exact: true });
        this.accountSettingsSection = page.getByText('ACCOUNT SETTINGS', { exact: true });
        this.paymentsSection = page.getByText('PAYMENTS', { exact: true });
        this.myStuffSection = page.getByText('MY STUFF', { exact: true });
        this.manageAddressesHeading = page.getByText('Manage Addresses', { exact: true }).last();
        this.addNewAddressButton = page.getByText('ADD A NEW ADDRESS', { exact: true });
        this.addressFormFields = {
            name: page.getByText('Name', { exact: true }).locator('xpath=preceding::input[1]'),
            mobileNumber: page.getByText('10-digit mobile number', { exact: true }).locator('xpath=preceding::input[1]'),
            pincode: page.getByText('Pincode', { exact: true }).locator('xpath=preceding::input[1]'),
            locality: page.getByText('Locality', { exact: true }).locator('xpath=preceding::input[1]'),
            address: page.getByText('Address (Area and Street)', { exact: true }).locator('xpath=preceding::textarea[1]'),
            city: page.getByText('City/District/Town', { exact: true }).locator('xpath=preceding::input[1]'),
            landmark: page.getByText('Landmark (Optional)', { exact: true }).locator('xpath=preceding::input[1]'),
            alternatePhone: page.getByText('Alternate Phone (Optional)', { exact: true }).locator('xpath=preceding::input[1]')
        };
        this.addressTypeOption = type => page.getByText(type, { exact: true }).last();
        this.addressTypeRadio = type => this.page.locator('input[type="radio"]').nth(type === 'Home' ? 0 : 1);
        this.saveAddressButton = page.getByRole('button', { name: 'Save' });
        this.cancelAddressButton = page.getByRole('button', { name: 'Cancel' });
        this.stateDropdown = page.locator('select');
    }

    async openAccountPage(accountUrl) {
        if (!accountUrl) {
            throw new Error('FLIPKART_ACCOUNT_URL must be set to open the My Account page.');
        }

        await this.page.goto(accountUrl, { waitUntil: 'domcontentloaded' });
        await expect(this.myOrdersSection).toBeVisible({ timeout: 15000 });
    }

    async verifySidebarSections() {
        await expect(this.myOrdersSection).toBeVisible();
        await expect(this.accountSettingsSection).toBeVisible();
        await expect(this.paymentsSection).toBeVisible();
        await expect(this.myStuffSection).toBeVisible();
    }

    async navigateToMenuItem(locator, expectedUrl) {
        await expect(locator).toBeVisible();
        await locator.click();
        await expect(this.page).toHaveURL(expectedUrl);
    }

    async verifyProfileFieldsPopulated(fieldLabels) {
        for (const [fieldKey, configuredLabels] of Object.entries(fieldLabels)) {
            if (fieldKey === 'name') {
                const nameInputs = this.page.locator('input[disabled]');
                for (const index of [0, 1]) {
                    const nameInput = nameInputs.nth(index);
                    await expect(nameInput, `Name field ${index + 1} should be visible`).toBeVisible();
                    await expect(nameInput, `Name field ${index + 1} should be populated`).toHaveValue(/\S+/);
                }
                continue;
            }

            const labels = Array.isArray(configuredLabels)
                ? configuredLabels
                : [configuredLabels];
            let fieldLabel;

            for (const label of labels) {
                const matchingLabel = this.page.getByText(label, { exact: true });
                if (await matchingLabel.count() > 0) {
                    fieldLabel = matchingLabel.first();
                    break;
                }
            }

            expect(fieldLabel, `A visible label should exist for ${fieldKey}`).toBeTruthy();
            const field = fieldLabel.locator('xpath=following::input[1]');
            await expect(field, `${fieldKey} should be visible`).toBeVisible();
            await expect(field, `${fieldKey} should be populated`).toHaveValue(/\S+/);
        }
    }

    async openNewAddressForm() {
        await expect(this.addNewAddressButton).toBeVisible();
        await this.addNewAddressButton.click();
        await expect(this.addressFormFields.name).toBeVisible();
    }

    async verifyAddressFormFieldsVisible() {
        for (const locator of Object.values(this.addressFormFields)) {
            await expect(locator).toBeVisible();
        }
        await expect(this.stateDropdown).toBeVisible();
    }

    async verifyAddressFormActionsVisible() {
        await expect(this.saveAddressButton).toBeVisible();
        await expect(this.cancelAddressButton).toBeVisible();
    }

    async verifyAddressTypeOptionsVisible() {
        await expect(this.addressTypeOption('Home')).toBeVisible();
        await expect(this.addressTypeOption('Work')).toBeVisible();
    }

    async selectAddressType(type) {
        await this.addressTypeOption(type).click();
        const radio = this.addressTypeRadio(type);
        if (await radio.count()) {
            await expect(radio).toBeChecked();
        }
    }

    async verifyStateOptionsAvailable() {
        const options = this.stateDropdown.locator('option');
        await expect(options).not.toHaveCount(0);
        await expect(options).not.toHaveCount(1);
    }

    async fillAddressFields(addressData) {
        for (const [fieldKey, locator] of Object.entries(this.addressFormFields)) {
            if (addressData[fieldKey] !== undefined) {
                await locator.fill(addressData[fieldKey]);
            }
        }
    }

    async fillAddressForm(addressData) {
        await this.fillAddressFields(addressData);
        await this.selectAddressType(addressData.addressType);
        await this.saveAddressButton.click();
    }

    async verifyAddressValidationMessage(messagePattern) {
        await expect(this.page.getByText(messagePattern).first()).toBeVisible();
    }

    async verifyAddressFormRemainsOpen() {
        await expect(this.addressFormFields.name).toBeVisible();
    }

    async verifyAddressFormClosed() {
        await expect(this.addressFormFields.name).toBeHidden();
    }

    async cancelNewAddressForm() {
        await this.cancelAddressButton.click();
        await this.verifyAddressFormClosed();
    }

    async verifySavedAddressDetails(addressData) {
        for (const fieldKey of ['name', 'mobileNumber', 'address', 'pincode']) {
            await expect(this.page.getByText(addressData[fieldKey], { exact: false }).first()).toBeVisible();
        }
    }

    async verifyRequiredFieldValidation(locator) {
    const validationMessage = await locator.evaluate(
        el => el.validationMessage
    );
    expect(validationMessage).toContain('Please fill in this field.');
    }

    async verifyAddressDisplayed(uniqueAddressText) {
        await expect(this.page.getByText(uniqueAddressText, { exact: false })).toBeVisible();
    }

    async verifyContentHeading(headings, sidebarHeading) {
        const candidates = Array.isArray(headings) ? headings : [headings];

        for (const heading of candidates) {
            const matchingText = this.page.getByText(heading, { exact: true });
            const count = await matchingText.count();
            const isSidebarHeading = heading === sidebarHeading;

            if (count < (isSidebarHeading ? 2 : 1)) {
                continue;
            }

            await expect(matchingText.nth(count > 1 ? 1 : 0)).toBeVisible();
            return;
        }
        throw new Error(`Expected page content heading not found: ${candidates.join(' or ')}`);
    }
}

module.exports = MyAccountPage;