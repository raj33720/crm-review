import mongoose from 'mongoose';

/**
 * Builds a MongoDB aggregation pipeline for leads querying.
 * Supports filtering, text search, sorting, pagination, and total count.
 * All operations run in a single DB round-trip using $facet.
 *
 * IMPORTANT: $text must be in its own $match stage (MongoDB constraint).
 * Other filters are applied in a separate $match after text search.
 */
export function buildLeadsPipeline({
  page = 1,
  limit = 20,
  sortBy = 'createdAt',
  sortOrder = 'desc',
  status,
  owner,
  search,
}) {
  const pipeline = [];

  // Stage 1: Text search MUST be in its own $match stage (MongoDB requirement)
  // Cannot combine $text with other query operators in the same $match
  if (search) {
    pipeline.push({ $match: { $text: { $search: search } } });
    pipeline.push({ $addFields: { score: { $meta: 'textScore' } } });
  }

  // Stage 2: Apply filters separately (after text search)
  const filterStage = {};
  if (status) filterStage.status = status;
  if (owner) filterStage.owner = new mongoose.Types.ObjectId(owner);

  if (Object.keys(filterStage).length > 0) {
    pipeline.push({ $match: filterStage });
  }

  // Stage 3: Determine sort — use relevance score for text search, field sort otherwise
  const sortStage = search
    ? { score: { $meta: 'textScore' } }
    : { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  // Stage 4: $facet — run count + data retrieval in single DB call
  pipeline.push({
    $facet: {
      metadata: [{ $count: 'totalCount' }],
      data: [
        { $sort: sortStage },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'users',
            localField: 'owner',
            foreignField: '_id',
            as: 'ownerDetails',
            pipeline: [{ $project: { name: 1, email: 1 } }],
          },
        },
        { $unwind: { path: '$ownerDetails', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            name: 1,
            email: 1,
            company: 1,
            status: 1,
            createdAt: 1,
            owner: { $ifNull: ['$ownerDetails.name', 'Unassigned'] },
          },
        },
      ],
    },
  });

  return pipeline;
}
