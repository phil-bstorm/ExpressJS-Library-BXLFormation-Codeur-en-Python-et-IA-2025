const serviceCallResult = require("../responses/serviceCallResult.response");
const authorRepository = require("../repositories/author.repository");

const findAll = async (filters) => {
  if (JSON.stringify(filters) === "{}") {
    const authors = await authorRepository.findAll();
    return serviceCallResult.ok(authors);
  }

  const authors = await authorRepository.findAllFiltered(filters);
  return serviceCallResult.ok(authors);
};

const findById = async (id) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }
  return serviceCallResult.ok(author);
};

const create = async (props) => {
  const { firstname, lastname } = props;

  if (firstname && lastname) {
    await authorRepository.create(props);
    return serviceCallResult.created();
  }

  const errorDetails = [];
  if (!firstname) errorDetails.push("firstname is required");
  if (!lastname) errorDetails.push("lastname is required");

  return serviceCallResult.badRequest(errorDetails.join(", "));
};

const update = async (id, props) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }

  const { firstname, lastname, birthdate } = props;

  if (firstname || lastname || birthdate !== undefined) {
    await authorRepository.update(author, props);
    return serviceCallResult.noContent();
  }

  return serviceCallResult.badRequest(
    "At least one of the following fields must be provided: firstname, lastname, birthdate"
  );
};

const remove = async (id) => {
  const author = await authorRepository.findById(id);
  if (!author) {
    return serviceCallResult.notFound(`Author with id ${id} not found`);
  }

  await authorRepository.remove(author);
  return serviceCallResult.noContent();
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
