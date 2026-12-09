module.exports = {
    menuText: 'All Notifications',
    content: {
        allCaughtUpHeading: 'All caught up!',
        noNotificationsMessage: 'There are no new notifications for you.'
    },
    validation: {
        errorPattern: /error|something went wrong|failed/i,
        nonEmptyText: /\S+/
    },
    expected: {
        emptyNotificationCount: 0,
        illustrationCount: 1,
        errorCount: 0,
        loadingCount: 0
    },
    urlPatterns: {
        notifications: /\/notifications(?:[/?#].*)?$/
    }
};