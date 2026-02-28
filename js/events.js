// events.js
// Handles core event logic (Add, Edit, Delete, Get)

import { storage } from './storage.js';
import { getGovernmentHolidays } from './holidays.js';

let allEvents = [];

export const eventsManager = {
    init: (year) => {
        // Load custom events from LS
        const customEvents = storage.getEvents();

        // Load gov holidays based on current view/year roughly
        // To be thorough, load for current, next and previous year
        const govEvents = [
            ...getGovernmentHolidays(year - 1),
            ...getGovernmentHolidays(year),
            ...getGovernmentHolidays(year + 1)
        ];

        // Combine them
        allEvents = [...govEvents, ...customEvents];
    },

    getAll: () => allEvents,

    getEventsForDate: (dateString) => {
        return allEvents
            .filter(e => e.date === dateString)
            .sort((a, b) => {
                // sort by time
                if (!a.startTime) return 1;
                if (!b.startTime) return -1;
                return a.startTime.localeCompare(b.startTime);
            });
    },

    getEventById: (id) => {
        return allEvents.find(e => e.id === id);
    },

    addEvent: (eventData) => {
        eventData.id = `evt-${Date.now()}`;
        eventData.isReadOnly = false;

        // Add to array
        allEvents.push(eventData);

        // Save only non-readOnly to LS
        eventsManager.saveToStorage();
    },

    updateEvent: (id, eventData) => {
        const index = allEvents.findIndex(e => e.id === id);
        if (index > -1 && !allEvents[index].isReadOnly) {
            allEvents[index] = { ...allEvents[index], ...eventData, id }; // keep same id
            eventsManager.saveToStorage();
        }
    },

    deleteEvent: (id) => {
        const index = allEvents.findIndex(e => e.id === id);
        if (index > -1 && !allEvents[index].isReadOnly) {
            allEvents.splice(index, 1);
            eventsManager.saveToStorage();
        }
    },

    saveToStorage: () => {
        // We only save events that are NOT readOnly (i.e. not preloaded Gov holidays)
        const customEvents = allEvents.filter(e => !e.isReadOnly);
        storage.saveEvents(customEvents);
    }
};
