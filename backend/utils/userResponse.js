module.exports = function userResponse(user) {
  const data = typeof user.toObject === "function" ? user.toObject() : { ...user };
  delete data.password;
  delete data.__v;
  return data;
};
