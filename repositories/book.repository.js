const {
  models: { book, author },
} = require("../models");

const findAll = () => {
  return book.findAll({ include: [{ model: author, as: "author" }] });
};

const findAllFiltered = (filter) => {
  const where = {};
  const authorInclude = {
    model: author,
    as: "author",
    where: {},
  };

  // filter on book fields
  if (filter.title) {
    where.title = filter.title;
  }
  if (filter.maxReleaseYear || filter.minReleaseYear) {
    where.release_year = {};
    if (filter.maxReleaseYear) {
      where.release_year[Op.lte] = filter.maxReleaseYear;
    }
    if (filter.minReleaseYear) {
      where.release_year[Op.gte] = filter.minReleaseYear;
    }
  }

  if (filter.authorId) {
    where.author_id = filter.authorId;
  }

  // filter on author fields
  if (filter.authorFirstname) {
    // filter on author's firstname
    authorInclude.where.firstname = filter.authorFirstname;
  }
  if (filter.authorLastname) {
    // filter on author's lastname
    authorInclude.where.lastname = filter.authorLastname;
  }

  if (filter.maxAuthorBirthdate || filter.minAuthorBirthdate) {
    // filter on author's birthdate
    authorInclude.where.birthdate = {};
    if (filter.maxAuthorBirthdate) {
      authorInclude.where.birthdate[Op.lte] = filter.maxAuthorBirthdate;
    }
    if (filter.minAuthorBirthdate) {
      authorInclude.where.birthdate[Op.gte] = filter.minAuthorBirthdate;
    }
  }

  return book.findAll({ where, include: [authorInclude] });
};

const findById = (id) => {
  return book.findByPk(id, { include: [{ model: author, as: "author" }] });
};

const create = (newBook) => {
  return book.create(newBook);
};

const update = (entity, updatedBook) => {
  entity.title = updatedBook.title || entity.title;
  entity.description = updatedBook.description || entity.description;

  if (updatedBook.release_year !== undefined) {
    entity.release_year = updatedBook.release_year;
  }

  if (updatedBook.author_id !== undefined) {
    entity.author_id = updatedBook.author_id;
  }

  return entity.save();
};

const remove = (entity) => {
  return entity.destroy();
};

module.exports = {
  findAll,
  findAllFiltered,
  findById,
  create,
  update,
  remove,
};
