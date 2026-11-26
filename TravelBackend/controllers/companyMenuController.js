const asyncHandler = require('../utils/asyncHandler');
const { CompanyMenuItem } = require('../models');

const getItems = asyncHandler(async (_req, res) => {
  const data = await CompanyMenuItem.findAll({ where: { isActive: true }, order: [['menuKey', 'ASC'], ['sortOrder', 'ASC'], ['id', 'ASC']] });
  res.json({ success: true, data });
});

const getAdminItems = asyncHandler(async (_req, res) => {
  const data = await CompanyMenuItem.findAll({ order: [['menuKey', 'ASC'], ['sortOrder', 'ASC'], ['id', 'ASC']] });
  res.json({ success: true, data });
});

const saveItem = asyncHandler(async (req, res) => {
  const { menuKey = 'company', label, labelNp = '', description = '', descriptionNp = '', href, sortOrder = 0, isActive = true } = req.body;
  if (!label?.trim() || !href?.trim() || !href.startsWith('/')) {
    return res.status(400).json({ success: false, message: 'Label and an internal website path are required.' });
  }
  if (!['nepalTours', 'travelInfo', 'company'].includes(menuKey)) return res.status(400).json({ success: false, message: 'Choose a valid navigation dropdown.' });
  const values = { menuKey, label: label.trim(), labelNp: labelNp.trim(), description: description.trim(), descriptionNp: descriptionNp.trim(), href: href.trim(), sortOrder: Number(sortOrder) || 0, isActive: Boolean(isActive) };
  const item = req.params.id
    ? await CompanyMenuItem.findByPk(req.params.id)
    : await CompanyMenuItem.create(values);
  if (!item) return res.status(404).json({ success: false, message: 'Company menu item not found.' });
  if (req.params.id) await item.update(values);
  res.status(req.params.id ? 200 : 201).json({ success: true, data: item });
});

const deleteItem = asyncHandler(async (req, res) => {
  const item = await CompanyMenuItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Company menu item not found.' });
  await item.destroy();
  res.json({ success: true });
});

module.exports = { getItems, getAdminItems, saveItem, deleteItem };
