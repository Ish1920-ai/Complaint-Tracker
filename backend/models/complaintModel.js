const client = require("../db/esClient");
const INDEX = process.env.ES_INDEX;
async function createIndex() {
    const exists = await client.indices.exists({index : INDEX});
    if (exists) return;
    await client.indices.create ({
        index : INDEX,
        settings : {
            number_of_shards : 1,
            number_of_replicas : 0
        },
        mappings : {
            dynamic : "strict",
            properties : {
                title : { type : "text", fields : { keyword : { type : "keyword" }}},
                description : { type : "text" },
                status : { type : "keyword" },
                userId : { type : "keyword" },
                created_at : { type : "date" },
                category : { type : "keyword" },
                amount : { type : "scaled_float", scaling_factor : 100 },
                transactions : {
                    type : "nested",
                    properties : {
                        txn_id : { type : "keyword" },
                        amount : { type : "scaled_float", scaling_factor : 100 },
                        method : { type : "keyword" },
                        type : { type : "keyword" },
                        status : { type : "keyword" },
                        timestamp : { type : "date" }
                    }
                }
            }
        }
    });
}
function toComplaint(doc) {
    return { id : doc._id, ...doc._source};
}
async function create(data) {
    const document = { ...data, created_at : new Date().toISOString() };
    const result = await client.index ({
        index : INDEX,
        document : document,
        refresh : "wait_for"
    });
    return { id : result._id, ...document };
}
async function findById(id) {
    try {
        const result = await client.get({
            index : INDEX,
            id : id
        });
        return toComplaint(result);
    } catch(err) {
        if (err.meta?.statusCode === 404) return null;
        throw err;
    }
}
async function findAll() {
    const result = await client.search ({
        index : INDEX,
        size : 100,
        sort : [{ created_at : "desc" }]
    });
    return result.hits.hits.map(toComplaint);
}
async function update(id, fields) {
    try {
        await client.update ({
            index : INDEX,
            id : id,
            doc : fields,
            refresh : "wait_for"
        });
        return findById(id);
    } catch(err) {
        if (err.meta?.statusCode === 404) return null;
        throw err;
    }
}
async function remove(id) {
    const existing = await findById(id);
    if (!existing) return null;
    await client.delete ({
        index : INDEX,
        id : id,
        refresh : "wait_for"
    });
    return existing;
}
const SORT_FIELDS = { created_at : "created_at", title : "title.keyword" };
async function search ({q, status, from, to, sortBy, order, page, size}) {
    const must = [];
    const filter = [];
    if (q) {
        must.push({ multi_match : { query : q, fields : ["title", "description"] } });
    }
    if (status) {
        filter.push({ term : { status : status } });        
    }
    if (from || to) {
        filter.push({ range : { created_at: { gte: from, lte: to } } });
    }
    const result = await client.search({
        index: INDEX,
        query: { bool: { must: must, filter: filter } },
        sort: [{ [SORT_FIELDS[sortBy]]: order }],          
        from: (page - 1) * size,
        size: size,
        track_total_hits: true                            
    });

    return {
        total: result.hits.total.value,                    
        page: page,
        size: size,
        results: result.hits.hits.map(toComplaint)
    };
}
module.exports = {createIndex, create, findById, findAll, update, remove, search};