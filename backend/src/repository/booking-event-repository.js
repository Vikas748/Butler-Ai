const CrudRepository = require('./crud-repository');
const { BookingEvent } = require('../models');

class BookingEventRepository extends CrudRepository {
    constructor() {
        super(BookingEvent);
    }

    async findByEventId(eventId, options = {}) {
        return BookingEvent.findOne({
            where: { eventId: String(eventId).trim() },
            ...options
        });
    }
}

module.exports = BookingEventRepository;
