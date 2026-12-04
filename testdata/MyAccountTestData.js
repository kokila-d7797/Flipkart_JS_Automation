const uniqueToken = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const uniqueLetters = () => Array.from(
    { length: 6 },
    () => String.fromCharCode(65 + Math.floor(Math.random() * 26))
).join('');

const createAddressData = () => {
    const token = uniqueToken();
    const digits = `${Date.now()}${Math.floor(Math.random() * 1000000000)}`.slice(-9);
    const uniqueAddressText = `Automation QA address ${token}`;

    return {
        name: `Automation User ${uniqueLetters()}`,
        mobileNumber: `9${digits}`,
        pincode: '600071',
        locality: `Automation Locality ${token}`,
        address: `${uniqueAddressText}, Test Street`,
        city: 'Chennai',
        landmark: `Near Test Stop ${token}`,
        alternatePhone: `8${digits}`,
        addressType: 'Home',
        uniqueAddressText
    };
};

module.exports = {
    profileFieldLabels: {
        name: 'Name',
        mobileNumber: 'Mobile Number',
        emailId: ['Email ID', 'Email Address']
    },
    pageHeadings: {
        manageAddresses: 'Manage Addresses',
        panCardInformation: 'PAN Card Information',
        giftCards: 'Gift Cards',
        savedCards: ['Manage Saved Cards', 'Saved Cards']
    },
    pageContent: {
        noSavedUPI: 'No VPAs saved to be shown'
    },
    address: createAddressData(),
    createAddressData,
    addressTypes: {
        home: 'Home',
        work: 'Work'
    },
    addressValidation: {
        emptyForm: {
            name: /name.*(required|valid)|enter.*name/i,
            mobileNumber: /mobile.*(required|valid)|valid.*mobile|enter.*mobile/i,
            pincode: /pincode.*(required|valid)|valid.*pincode|pin code/i,
            locality: /locality.*(required|valid)|enter.*locality/i,
            address: /address.*(required|valid)|enter.*address/i,
            city: /city.*(required|valid)|enter.*city/i
        },
        invalidPincode: /pincode.*(valid|digits)|valid.*pincode|pin code/i,
        invalidName: /name.*(valid|letters)|valid.*name/i,
        invalidMobileNumber: /mobile.*(valid|digits)|valid.*mobile|phone/i,
        invalidAddress: /address.*(required|valid)|enter.*address/i,
        invalidInputs: {
            pincode: [
                { label: 'alphabet input', value: 'ABCDEF', expected: '' },
                { label: 'special characters', value: '!@#$%^',  expected: '' },
                { label: 'less than 6 digits', value: '12345', expected: '12345' },
                { label: 'greater than 6 digits', value: '1234567', expected: '1234567' }
            ],
            name: [
                { label: 'numeric only', value: '123456' },
                { label: 'special characters only', value: '!@#$%^' }
            ],
            mobileNumber: [
                { label: 'less than 10 digits', value: '123456789', expected: '123456789' },
                { label: 'greater than 10 digits', value: '12345678901', expected: 'Not a valid phone number' },
                { label: 'alphabets', value: 'ABCDEFGHIJ', expected: '' }
                
            ]
        }
    },
    urlPatterns: {
        profileInformation: /\/account(?:[?#].*)?$/,
        manageAddresses: /\/account\/addresses(?:[?#].*)?$/,
        panCardInformation: /\/account\/pancard(?:[?#].*)?$/,
        giftCards: /\/account\/giftcard(?:[?#].*)?$/,
        savedUPI: /\/account\/vpadetails(?:[?#].*)?$/,
        savedCards: /\/account\/carddetails(?:[?#].*)?$/
    }
};
