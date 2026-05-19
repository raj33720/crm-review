import { Lead } from './leads.model.js';
import { buildLeadsPipeline } from './leads.aggregation.js';
import { redis } from '../../config/redis.js';

/**
 * Build a stable, deterministic cache key from query params.
 * JSON.stringify doesn't guarantee key order — this does.
 */
function buildCacheKey(prefix, params) {
  const { page, limit, sortBy, sortOrder, status, owner, search } = params;
  return `${prefix}:p${page}:l${limit}:sb${sortBy}:so${sortOrder}:st${status || ''}:ow${owner || ''}:q${search || ''}`;
}

export class LeadsService {
  static async getLeads(queryParams) {
    const { page, limit, sortBy, sortOrder, status, owner, search } = queryParams;
    const cacheKey = buildCacheKey('leads', queryParams);

    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const pipeline = buildLeadsPipeline({
      page,
      limit,
      sortBy,
      sortOrder,
      status,
      owner,
      search,
    });

    const [result] = await Lead.aggregate(pipeline).allowDiskUse(true);
    const total = result?.metadata?.[0]?.totalCount || 0;

    const response = {
      data: result?.data || [],
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    await redis.setex(cacheKey, 30, JSON.stringify(response));
    return response;
  }

  static async createLead(data) {
    const lead = await Lead.create(data);
    // Invalidate list caches
    const keys = await redis.keys('leads:*');
    if (keys.length > 0) await redis.del(...keys);
    return lead;
  }

  static async updateLead(id, data) {
    const lead = await Lead.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!lead) throw new Error('Lead not found');
    const keys = await redis.keys('leads:*');
    if (keys.length > 0) await redis.del(...keys);
    return lead;
  }

  static async deleteLead(id) {
    const lead = await Lead.findByIdAndDelete(id);
    if (!lead) throw new Error('Lead not found');
    const keys = await redis.keys('leads:*');
    if (keys.length > 0) await redis.del(...keys);
    return lead;
  }

  static async globalSearch(query, limit = 10) {
    const cacheKey = `search:${query}:${limit}`;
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
  }
}
