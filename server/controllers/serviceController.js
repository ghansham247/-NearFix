const Service = require('../models/Service');
const Provider = require('../models/Provider');
const HttpError = require('../utils/HttpError');
const asyncHandler = require('../utils/asyncHandler');
const { slugify } = require('../utils/helpers');

exports.listServices = asyncHandler(async (_req, res) => {
  const services = await Service.find().sort('name');
  res.json({ services });
});

exports.createService = asyncHandler(async (req, res) => {
  const { name, category, description, icon } = req.body;
  const service = await Service.create({ name, slug: slugify(name), category, description, icon });
  res.status(201).json({ service });
});

exports.updateService = asyncHandler(async (req, res) => {
  const { name, category, description, icon } = req.body;
  const patch = { category, description, icon };
  if (name) Object.assign(patch, { name, slug: slugify(name) });
  Object.keys(patch).forEach((k) => patch[k] === undefined && delete patch[k]);
  const service = await Service.findByIdAndUpdate(req.params.id, patch, { new: true, runValidators: true });
  if (!service) throw new HttpError(404, 'Service not found');
  res.json({ service });
});

exports.deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) throw new HttpError(404, 'Service not found');
  await Provider.updateMany({}, { $pull: { services: service._id } });
  res.json({ message: 'Service deleted' });
});
