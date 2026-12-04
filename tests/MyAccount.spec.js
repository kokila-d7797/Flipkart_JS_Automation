require('dotenv').config();
const { test, expect } = require('@playwright/test');
const MyAccountPage = require('../pages/MyAccountPage');
const LoginPage = require('../pages/LoginPage');
const { getMobile } = require('../config/env');
const testData = require('../testdata/MyAccountTestData');

test.describe.configure({ mode: 'serial' });

test.describe('Flipkart - My Account Module', () => {
    test.setTimeout(10 * 60 * 1000);

    let context;
    let page;
    let accountPage;
    let loginPage;

    test.beforeAll(async ({ browser }) => {
        test.setTimeout(10 * 60 * 1000);
        console.log('Creating one browser session for all My Account tests.');
        context = await browser.newContext();
        page = await context.newPage();
        loginPage = new LoginPage(page);
        accountPage = new MyAccountPage(page);

        console.log('Opening Flipkart and requesting a login OTP.');
        await page.goto(process.env.FLIPKART_ACCOUNT_URL, {
            waitUntil: 'domcontentloaded'
        });
        await loginPage.requestOtp(getMobile());
        await loginPage.completeOtpManually();
        await expect(accountPage.myOrdersSection).toBeVisible({ timeout: 60000 });
    });

    test.beforeEach(async () => {
        await accountPage.openAccountPage(process.env.FLIPKART_ACCOUNT_URL);
        await accountPage.verifySidebarSections();
    });

    test.skip('MP_01 - Validate Profile Information fields', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.profileInformation,
            testData.urlPatterns.profileInformation
        );
        await accountPage.verifyProfileFieldsPopulated(testData.profileFieldLabels);
    });

    test.skip('MP_02 - Validate PAN Card Information page', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.panCardInformation,
            testData.urlPatterns.panCardInformation
        );
        await accountPage.verifyContentHeading(testData.pageHeadings.panCardInformation);
        await expect(page).toHaveURL(testData.urlPatterns.panCardInformation);
    });

    test.skip('MP_03 - Validate Gift Cards page', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.giftCards,
            testData.urlPatterns.giftCards
        );
        await accountPage.verifyContentHeading(testData.pageHeadings.giftCards);
        await expect(page).toHaveURL(testData.urlPatterns.giftCards);
    });

    test.skip('MP_04 - Validate Saved UPI page', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.savedUPI,
            testData.urlPatterns.savedUPI
        );
        await expect(page.getByText(testData.pageContent.noSavedUPI, { exact: true })).toBeVisible();
        await expect(page).toHaveURL(testData.urlPatterns.savedUPI);
    });

    test.skip('MP_05 - Validate Saved Cards page', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.savedCards,
            testData.urlPatterns.savedCards
        );
        await accountPage.verifyContentHeading(
            testData.pageHeadings.savedCards,
            'Saved Cards'
        );
        await expect(page).toHaveURL(testData.urlPatterns.savedCards);
    });

    test('MA_01 - Verify Manage Addresses page displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await expect(accountPage.manageAddressesHeading).toBeVisible();
    });

    test('MA_02 - Verify Add New Address button displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await expect(accountPage.addNewAddressButton).toBeVisible();
    });

    test('MA_03 - Verify Add New Address opens the form', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await accountPage.verifyAddressFormFieldsVisible();
    });

    test('MA_04 - Verify Pincode field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.pincode).toBeVisible();
    });

    test('MA_05 - Verify Name field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.name).toBeVisible();
    });

    test('MA_06 - Verify Mobile Number field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.mobileNumber).toBeVisible();
    });

    test('MA_07 - Verify Locality field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.locality).toBeVisible();
    });

    test('MA_08 - Verify Address field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.address).toBeVisible();
    });

    test('MA_09 - Verify City/District/Town field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.city).toBeVisible();
    });

    test('MA_10 - Verify State dropdown and options displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.stateDropdown).toBeVisible();
        await accountPage.verifyStateOptionsAvailable();
    });

    test('MA_11 - Verify Landmark field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.landmark).toBeVisible();
    });

    test('MA_12 - Verify Alternate Phone field displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.addressFormFields.alternatePhone).toBeVisible();
    });

    test('MA_13 - Verify Home and Work address types are selectable exclusively', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await accountPage.verifyAddressTypeOptionsVisible();
        await accountPage.selectAddressType(testData.addressTypes.home);
        await expect(accountPage.addressTypeRadio(testData.addressTypes.home)).toBeChecked();
        await accountPage.selectAddressType(testData.addressTypes.work);
        await expect(accountPage.addressTypeRadio(testData.addressTypes.work)).toBeChecked();
        await expect(accountPage.addressTypeRadio(testData.addressTypes.home)).not.toBeChecked();
    });

    test('MA_14 - Verify Save and Cancel buttons displayed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await accountPage.verifyAddressFormActionsVisible();
    });

    test('MA_15 - Verify empty form validation messages', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await accountPage.saveAddressButton.click();
        await accountPage.saveAddressButton.click();
        await accountPage.verifyRequiredFieldValidation(accountPage.addressFormFields.name);
  });

    test('MA_16 - Verify invalid Pincode validation', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();

        for (const invalidInput of testData.addressValidation.invalidInputs.pincode) {
            await accountPage.addressFormFields.pincode.fill(invalidInput.value);
            await accountPage.addressFormFields.pincode.press('Tab');
            await accountPage.saveAddressButton.click();
            await expect(accountPage.addressFormFields.pincode).toHaveValue(invalidInput.expected);
        }
    });

    test('MA_17 - Verify invalid Name validation', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();

        for (const invalidInput of testData.addressValidation.invalidInputs.name) {
            await accountPage.addressFormFields.name.fill(invalidInput.value);
            await accountPage.addressFormFields.name.press('Tab');
            await accountPage.saveAddressButton.click();
            await expect(accountPage.addressFormFields.name).toHaveValue('');
        }
    });

    test('MA_18 - Verify invalid Mobile Number validation', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();

        for (const invalidInput of testData.addressValidation.invalidInputs.mobileNumber) {
            await accountPage.addressFormFields.mobileNumber.fill(invalidInput.value);
            await accountPage.addressFormFields.mobileNumber.press('Tab');
            await accountPage.saveAddressButton.click();
            await expect(accountPage.addressFormFields.mobileNumber).toHaveValue(invalidInput.expected);
        }
    });

    test('MA_19 - Verify Address mandatory validation', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        const addressData = testData.createAddressData();
        const { address, ...addressWithoutAddress } = addressData;
        await accountPage.fillAddressFields(addressWithoutAddress);
        await accountPage.saveAddressButton.click();
        await accountPage.verifyAddressValidationMessage(testData.addressValidation.invalidAddress);
    });

    test('MA_20 - Verify Save is enabled only after mandatory fields are completed', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await expect(accountPage.saveAddressButton).toBeDisabled();
        await accountPage.fillAddressFields(testData.createAddressData());
        await expect(accountPage.saveAddressButton).toBeEnabled();
    });

    test('MA_21 - Verify Cancel button closes the form', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        await accountPage.cancelNewAddressForm();
    });

    test('MA_22 - Verify address saved successfully with valid data', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        const addressData = testData.createAddressData();
        await accountPage.fillAddressForm(addressData);
        await accountPage.verifyAddressDisplayed(addressData.uniqueAddressText);
    });

    test('MA_23 - Verify newly added address card displays its details', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        const addressData = testData.createAddressData();
        await accountPage.fillAddressForm(addressData);
        await accountPage.verifySavedAddressDetails(addressData);
    });

    test('MA_24 - Verify address persists after page refresh', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );
        await accountPage.openNewAddressForm();
        const addressData = testData.createAddressData();
        await accountPage.fillAddressForm(addressData);
        await accountPage.verifyAddressDisplayed(addressData.uniqueAddressText);
        await page.reload({ waitUntil: 'domcontentloaded' });
        await expect(accountPage.manageAddressesHeading).toBeVisible();
        await accountPage.verifySavedAddressDetails(addressData);
    });

    test('MA_25 - Verify multiple addresses can be added successfully', async () => {
        await accountPage.navigateToMenuItem(
            accountPage.menuItems.manageAddresses,
            testData.urlPatterns.manageAddresses
        );

        const addressEntries = [
            testData.createAddressData(),
            testData.createAddressData()
        ];
        for (const addressData of addressEntries) {
            await accountPage.openNewAddressForm();
            await accountPage.fillAddressForm(addressData);
            await accountPage.verifyAddressDisplayed(addressData.uniqueAddressText);
        }
    });

    test.afterAll(async () => {
        if (context) {
            await context.close();
        }
    });
});
