function paginate(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function paged(items, total, page, limit) {
  return {
    items,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
  };
}

module.exports = { paginate, paged };
