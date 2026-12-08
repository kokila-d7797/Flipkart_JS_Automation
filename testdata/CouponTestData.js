module.exports = {
    menuText: 'My Coupons',
    pageHeadings: {
        myCoupons: 'My Coupons'
    },
    couponContent: {
        availableCouponsHeading: 'Available Coupons',
        upcomingCouponsHeading: 'Upcoming Coupons',
        expiredCouponsHeading: 'Expired Coupons',
        emptyCouponsMessage: 'No coupons available',
        viewMoreText: 'View more',
        viewTCText: 'View T&C',
        validUntilText: 'Valid till',
        termsModalTitle: /terms|conditions/i,
        closeTermsModalButton: /close|cancel|done/i
    },
    validation: {
        nonEmptyText: /\S+/
    },
    urlPatterns: {
        myCoupons: /\/account\/rewards(?:[/?#].*)?$/
    }
};
