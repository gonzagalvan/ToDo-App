// Mock manual: los tests de stores no deben cargar expo-notifications.
export const notificationService = {
    init: jest.fn().mockResolvedValue(true),
    scheduleNotification: jest.fn().mockResolvedValue('notif-test'),
    notifyNow: jest.fn().mockResolvedValue('notif-now'),
    scheduleNotificationAtDate: jest.fn().mockResolvedValue('notif-due'),
    cancelNotification: jest.fn().mockResolvedValue(undefined),
};
