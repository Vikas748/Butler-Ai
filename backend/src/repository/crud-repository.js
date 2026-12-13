class CrudRepository {
    constructor(model) {
        this.model = model;
    }

    async create(data, options = {}) {
        const result = await this.model.create(data, options);
        return result;
    }

    async destroy(modelId, options = {}) {
        await this.model.destroy({
            where: { id: modelId },
            ...options
        });
        return true;
    }

    async get(modelId, options = {}) {
        const result = await this.model.findByPk(modelId, options);
        return result;
    }

    async getAll(options = {}) {
        const result = await this.model.findAll(options);
        return result;
    }

    async update(modelId, data, options = {}) {
        await this.model.update(data, {
            where: { id: modelId },
            ...options
        });
        return this.get(modelId, options);
    }
}

module.exports = CrudRepository;
