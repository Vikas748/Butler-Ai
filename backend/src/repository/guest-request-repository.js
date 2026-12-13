const CrudRepository = require('./crud-repository');
const { GuestRequest, Room } = require('../models');

class GuestRequestRepository extends CrudRepository {
    constructor() {
        super(GuestRequest);
    }

    async getAllWithRoom(filter = {}) {
        const where = {};
        if (filter.status) {
            where.status = filter.status;
        }

        return GuestRequest.findAll({
            where,
            include: [
                {
                    model: Room,
                    as: 'room',
                    attributes: ['id', 'roomNumber', 'status']
                }
            ],
            order: [['createdAt', 'DESC']]
        });
    }
}

module.exports = GuestRequestRepository;
