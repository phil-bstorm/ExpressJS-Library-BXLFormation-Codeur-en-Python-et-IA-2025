const { Op } = require("sequelize");
const {
  models: { author },
} = require("../models");

const findAll = () => {
  return author.findAll();
};

const findAllFiltered = (filter) => {
  const where = {};

  if (filter.firstname) {
    where.firstname = filter.firstname;
  }

  if (filter.lastname) {
    where.lastname = filter.lastname;
  }

  if (maxBirthdate || minBirthdate) {
    where.birthdate = {};

    if (filter.maxBirthdate) {
      where.birthdate[Op.lte] = filter.maxBirthdate;
    }

    if (filter.minBirthdate) {
      where.birthdate[Op.gte] = filter.minBirthdate;
    }
  }

  return author.findAll(where);
};

const findById = (id) => {
  return author.findByPk(id);
};

const create = (newAuthor) => {
  return author.create(newAuthor);
};

const update = (entity, updatedAuthor) => {
  entity.firstname = updatedAuthor.firstname || entity.firstname;
  entity.lastname = updatedAuthor.lastname || entity.lastname;

  if (updatedAuthor.birthdate !== undefined) {
    entity.birthdate = updatedAuthor.birthdate;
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
