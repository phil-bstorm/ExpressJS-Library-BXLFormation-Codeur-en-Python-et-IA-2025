const apiCallResult = require("../responses/apiCallResult.response");
const bookService = require("../services/book.services");

const findAll = async (req, res) => {
  const result = await bookService.findAll(req.query);
  return apiCallResult(res, result);
};

const findById = async (req, res) => {
  const result = await bookService.findById(req.params.id);
  return apiCallResult(res, result);
};

const create = async (req, res) => {
  const result = await bookService.create(req.body);
  return apiCallResult(res, result);
};

const update = async (req, res) => {
  const result = await bookService.update(req.params.id, req.body);
  return apiCallResult(res, result);
};

const remove = async (req, res) => {
  const result = await bookService.remove(req.params.id);
  return apiCallResult(res, result);
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
