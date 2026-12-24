import Release from '../models/Release.js';

export const mongoRepository = {
  list: () => Release.find().sort({ createdAt: -1 }),
  findById: id => Release.findById(id),
  create: input => Release.create(input),
  save: release => release.save(),
  remove: async id => (await Release.deleteOne({ _id: id })).deletedCount === 1
};
