import { Lead } from '../leads/leads.model.js';
import { SavedSearch, SearchHistory } from './search.model.js';
import { redis } from '../../config/redis.js';
import { ApiError } from '../../utils/ApiError.js';

export const searchService = {
  async globalSearch(query, limit = 10) {
    const cacheKey = `gsearch:${query}:${limit}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const results = await Lead.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(limit)
      .select('name email company status')
      .lean();

    await redis.setex(cacheKey, 60, JSON.stringify(results));
    return results;
  },

  async saveSearch(userId, data) {
    const search = await SavedSearch.create({
      userId,
      name: data.name,
      query: data.query,
      filters: data.filters || {},
    });
    return search;
  },

  async getSavedSearches(userId) {
    return SavedSearch.find({ userId }).sort({ createdAt: -1 }).lean();
  },

  async deleteSavedSearch(userId, searchId) {
    const search = await SavedSearch.findOneAndDelete({ _id: searchId, userId });
    if (!search) {
      throw ApiError.notFound('Saved search not found');
    }
    return { message: 'Saved search deleted' };
  },

  async logSearchHistory(userId, query, filters, resultCount) {
    await SearchHistory.create({ userId, query, filters, resultCount });
  },

  async getSearchHistory(userId, limit = 20) {
    return SearchHistory.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  },

  async bulkUpdateLeads(ids, updates) {
    const result = await Lead.updateMany(
      { _id: { $in: ids } },
      { $set: updates }
    );
    const keys = await redis.keys('leads:*');
    if (keys.length > 0) await redis.del(...keys);
    return { modifiedCount: result.modifiedCount };
  },

  async bulkDeleteLeads(ids) {
    const result = await Lead.deleteMany({ _id: { $in: ids } });
    const keys = await redis.keys('leads:*');
    if (keys.length > 0) await redis.del(...keys);
    return { deletedCount: result.deletedCount };
  },

  async exportLeads(format, filters) {
    const query = {};
    if (filters) {
      let parsed;
      try {
        parsed = JSON.parse(filters);
      } catch {
        throw ApiError.badRequest('Invalid filters JSON format');
      }
      if (parsed.status) query.status = parsed.status;
      if (parsed.owner) query.owner = parsed.owner;
      if (parsed.search) query.$text = { $search: parsed.search };
    }

    const leads = await Lead.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    if (format === 'csv') {
      const headers = 'Name,Email,Company,Status,Owner,Created Date\n';
      const rows = leads.map(l =>
        `"${l.name}","${l.email}","${l.company}","${l.status}","${l.owner?.name || 'Unassigned'}","${new Date(l.createdAt).toISOString()}"`
      ).join('\n');
      return { data: headers + rows, contentType: 'text/csv', filename: 'leads-export.csv' };
    }

    return { data: leads, contentType: 'application/json', filename: 'leads-export.json' };
  },
};
