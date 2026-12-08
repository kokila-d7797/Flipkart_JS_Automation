module.exports = {
    menuText: 'My Reviews & Ratings',
    pageHeadings: {
        reviews: 'Reviews & Ratings'
    },
    content: {
        noReviewsHeading: 'No Reviews & Ratings',
        noReviewsMessage: 'You have not rated or reviewed any product yet!'
    },
    validation: {
        errorPattern: /error|something went wrong|failed/i,
        nonEmptyText: /\S+/
    },
    expected: {
        emptyReviewCount: 0,
        illustrationCount: 1,
        errorCount: 0,
        loadingCount: 0
    },
    urlPatterns: {
        reviews: /\/account\/reviews(?:[/?#].*)?$/
    }
};
