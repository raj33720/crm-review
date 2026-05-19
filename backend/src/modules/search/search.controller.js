import { searchService } from './search.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';

export const searchController = {
  async globalSearch(req, res, next) {
    try {
      const { q, limit } = req.query;
      const results = await searchService.globalSearch(q, parseInt(limit, 10) || 10);

      // Log search history in background (don't await)
      searchService.logSearchHistory(req.user.id, q, {}, results.length).catch(() => {});

      res.json(new ApiResponse(200, results, 'Search results'));
    } catch (err) {
      next(err);
    }
  },

  async saveSearch(req, res, next) {
    try {
      const search = await searchService.saveSearch(req.user.id, req.body);
      res.status(201).json(new ApiResponse(201, search, 'Search saved'));
    } catch (err) {
      next(err);
    }
  },

  async getSavedSearches(req, res, next) {
    try {
      const searches = await searchService.getSavedSearches(req.user.id);
      res.json(new ApiResponse(200, searches, 'Saved searches retrieved'));
    } catch (err) {
      next(err);
    }
  },

  async deleteSavedSearch(req, res, next) {
    try {
      const result = await searchService.deleteSavedSearch(req.user.id, req.params.id);
      res.json(new ApiResponse(200, result, 'Saved search deleted'));
    } catch (err) {
      next(err);
    }
  },

  async getSearchHistory(req, res, next) {
    try {
      const history = await searchService.getSearchHistory(req.user.id);
      res.json(new ApiResponse(200, history, 'Search history retrieved'));
    } catch (err) {
      next(err);
    }
  },

  async bulkUpdate(req, res, next) {
    try {
      const { ids, updates } = req.body;
      const result = await searchService.bulkUpdateLeads(ids, updates);
      res.json(new ApiResponse(200, result, 'Leads updated'));
    } catch (err) {
      next(err);
    }
  },

  async bulkDelete(req, res, next) {
    try {
      const { ids } = req.body;
      const result = await searchService.bulkDeleteLeads(ids);
      res.json(new ApiResponse(200, result, 'Leads deleted'));
    } catch (err) {
      next(err);
    }
  },

  async exportLeads(req, res, next) {
    try {
      const { format, filters } = req.query;
      const result = await searchService.exportLeads(format, filters);

      if (format === 'csv') {
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=${result.filename}`);
        return res.send(result.data);
      }

      res.json(new ApiResponse(200, result.data, 'Export complete'));
    } catch (err) {
      next(err);
    }
  },
};
