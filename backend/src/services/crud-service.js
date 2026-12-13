class CrudService {
    constructor(repository) {
        this.repository = repository;
    }

    async create(data) {
        return this.repository.create(data);
    }

    async destroy(id) {
        return this.repository.destroy(id);
    }

    async get(id) {
        return this.repository.get(id);
    }

    async getAll() {
        return this.repository.getAll();
    }

    async update(id, data) {
        return this.repository.update(id, data);
    }
}

module.exports = CrudService;
