// Mock manual: los tests de stores no deben cargar expo-calendar.
export const calendarService = {
    requestAccess: jest.fn().mockResolvedValue({ status: 'ok', data: true }),
    createTaskEvent: jest.fn().mockResolvedValue({ status: 'ok', data: 'event-1' }),
    deleteEvent: jest.fn().mockResolvedValue(undefined),
};
