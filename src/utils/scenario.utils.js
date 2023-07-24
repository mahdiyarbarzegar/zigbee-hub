const CSTR_TYPE = {
  SENSOR: 0,
  TIME: 1,
};

const CSTR_TIME_TYPE = {
  DAILY: 0,
  WEEKLY: 1,
};

const CSTR_PROPERTY_OPERATOR = {
  EQ: 0,
  GT: 1,
  LT: 2,
  NE: 3,
};

const CSTR_TIME_WEEK = {
  SATURDAY: 0,
  SUNDAY: 1,
  MONDAY: 2,
  TUESDAY: 3,
  WEDNESDAY: 4,
  THURSDAY: 5,
  FRIDAY: 6,
};

const CSTR_LOGIC = {
  AND: 0,
  OR: 1,
};

const CMD_TYPE = {
  SENSOR: 0,
  VOIC: 1,
};

const SCENARION_CONSTANT = {
  CSTR_TYPE,
  CSTR_TIME_TYPE,
  CSTR_PROPERTY_OPERATOR,
  CSTR_TIME_WEEK,
  CSTR_LOGIC,
  CMD_TYPE,
};

module.exports = { SCENARION_CONSTANT };
