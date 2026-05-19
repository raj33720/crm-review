import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    query: {
      type: String,
      required: true,
    },
    filters: {
      status: String,
      owner: String,
      dateFrom: Date,
      dateTo: Date,
      search: String,
    },
    resultCount: Number,
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const searchHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    query: String,
    filters: {
      status: String,
      owner: String,
      dateFrom: Date,
      dateTo: Date,
      search: String,
    },
    resultCount: Number,
  },
  { timestamps: true }
);

searchHistorySchema.index({ userId: 1, createdAt: -1 });
savedSearchSchema.index({ userId: 1, createdAt: -1 });

export const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);
export const SearchHistory = mongoose.model('SearchHistory', searchHistorySchema);
