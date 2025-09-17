const authorService = require("../services/author.services");
const apiCallResult = require("../responses/apiCallResult.response");

const findAll = async (req, res) => {
  const result = await authorService.findAll(req.query);
  return apiCallResult(res, result);
};

const findById = async (req, res) => {
  const result = await authorService.findById(req.params.id);
  return apiCallResult(res, result);
};

const create = async (req, res) => {
  const result = await authorService.create(req.body);
  return apiCallResult(res, result);
};

const update = async (req, res) => {
  const result = await authorService.update(req.params.id, req.body);
  return apiCallResult(res, result);
};

const remove = async (req, res) => {
  const result = await authorService.remove(req.params.id);
  return apiCallResult(res, result);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
