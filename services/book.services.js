const serviceCallResult = require("../responses/serviceCallResult.response");
const bookRepository = require("../repositories/book.repository");
const authorService = require("./author.services");

const findAll = async (filters) => {
  if (JSON.stringify(filters) === "{}") {
    const books = await bookRepository.findAll();
    return serviceCallResult.ok(books);
  }

  const books = await bookRepository.findAllFiltered(filters);
  return serviceCallResult.ok(books);
};

const findById = async (id) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }
  return serviceCallResult.ok(book);
};

const create = async (props) => {
  const { title, release_year, author_id } = props;

  if (title && release_year && author_id) {
    const authorServiceResult = await authorService.findById(author_id);

    if (authorServiceResult.ok) {
      await bookRepository.create(props);
      return serviceCallResult.created();
    } else {
      return authorServiceResult;
    }
  }

  const errorDetails = [];
  if (!title) errorDetails.push("title is required");
  if (!release_year) errorDetails.push("release_year is required");
  if (!author_id) errorDetails.push("author_id is required");

  return serviceCallResult.badRequest(errorDetails.join(", "));
};

const update = async (id, props) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }

  const { title, release_year, author_id } = props;

  if (title || release_year || author_id) {
    if (author_id) {
      const authorServiceResult = await authorService.findById(author_id);
      if (!authorServiceResult.ok) {
        return authorServiceResult;
      }
    }

    await bookRepository.update(book, props);
    return serviceCallResult.noContent();
  }

  return serviceCallResult.badRequest(
    "At least one of the following fields must be provided: title, release_year, author_id"
  );
};

const remove = async (id) => {
  const book = await bookRepository.findById(id);
  if (!book) {
    return serviceCallResult.notFound(`Book with id ${id} not found`);
  }
  await bookRepository.remove(book);
  return serviceCallResult.noContent();
};

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove,
};
