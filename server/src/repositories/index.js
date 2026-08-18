import { isConnected } from '../config/db.js';
import { hubs as seedHubs } from '../data/hubs.js';
import CallRequest from '../models/CallRequest.js';
import Hub from '../models/Hub.js';
import Lead from '../models/Lead.js';
import StoreApplication from '../models/StoreApplication.js';

/**
 * Thin data layer that works with or without MongoDB.
 *
 * With Mongo up, everything goes through Mongoose. Without it, reads come from
 * the seed dataset and writes land in these arrays for the life of the process
 * — enough to demo the whole funnel before a database is provisioned.
 */

const memory = {
  leads: [],
  storeApplications: [],
  callRequests: [],
};

const withId = (doc) => ({ ...doc, _id: `mem_${Math.random().toString(36).slice(2, 10)}` });

export const hubRepo = {
  async list({ city, state, status } = {}) {
    if (isConnected()) {
      const filter = {};
      if (city) filter.city = city;
      if (state) filter.state = state;
      if (status) filter.status = status;
      return Hub.find(filter).sort({ hubId: 1 }).lean();
    }

    return seedHubs.filter(
      (h) =>
        (!city || h.city === city) &&
        (!state || h.state === state) &&
        (!status || h.status === status),
    );
  },

  async stats() {
    const all = await this.list();
    return {
      total: all.length,
      live: all.filter((h) => h.status === 'live').length,
      panels: all.reduce((sum, h) => sum + (h.panels ?? 2), 0),
      catA: all.filter((h) => h.category === 'A').length,
      catB: all.filter((h) => h.category === 'B').length,
      cities: [...new Set(all.map((h) => h.city))],
    };
  },
};

export const leadRepo = {
  async create(payload) {
    if (isConnected()) return (await Lead.create(payload)).toObject();
    const doc = withId({ ...payload, status: 'new', createdAt: new Date() });
    memory.leads.push(doc);
    return doc;
  },
  async count() {
    return isConnected() ? Lead.countDocuments() : memory.leads.length;
  },
};

export const callRequestRepo = {
  async create(payload) {
    if (isConnected()) return (await CallRequest.create(payload)).toObject();
    const doc = withId({ ...payload, status: 'new', createdAt: new Date() });
    memory.callRequests.push(doc);
    return doc;
  },
  async count() {
    return isConnected() ? CallRequest.countDocuments() : memory.callRequests.length;
  },
};

export const storeApplicationRepo = {
  async create(payload) {
    if (isConnected()) return (await StoreApplication.create(payload)).toObject();
    const doc = withId({ ...payload, status: 'new', createdAt: new Date() });
    memory.storeApplications.push(doc);
    return doc;
  },
  async count() {
    return isConnected() ? StoreApplication.countDocuments() : memory.storeApplications.length;
  },
};
