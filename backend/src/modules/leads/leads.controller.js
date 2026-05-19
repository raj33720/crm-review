import { LeadsService } from './leads.service.js';
import { ApiResponse } from '../../utils/ApiResponse.js';

export class LeadsController {
  static async getLeads(req, res, next) {
    try {
      const result = await LeadsService.getLeads(req.query);
      res.json(new ApiResponse(200, result, 'Leads fetched'));
    } catch (err) {
      next(err);
    }
  }

  static async createLead(req, res, next) {
    try {
      const lead = await LeadsService.createLead(req.body);
      res.status(201).json(new ApiResponse(201, lead, 'Lead created'));
    } catch (err) {
      next(err);
    }
  }

  static async updateLead(req, res, next) {
    try {
      const lead = await LeadsService.updateLead(req.params.id, req.body);
      res.json(new ApiResponse(200, lead, 'Lead updated'));
    } catch (err) {
      next(err);
    }
  }

  static async deleteLead(req, res, next) {
    try {
      await LeadsService.deleteLead(req.params.id);
      res.json(new ApiResponse(200, null, 'Lead deleted'));
    } catch (err) {
      next(err);
    }
  }

  static async globalSearch(req, res, next) {
    try {
      const { q, limit } = req.query;
      const results = await LeadsService.globalSearch(q, parseInt(limit, 10) || 10);
      res.json(new ApiResponse(200, results, 'Search results'));
    } catch (err) {
      next(err);
    }
  }
}
