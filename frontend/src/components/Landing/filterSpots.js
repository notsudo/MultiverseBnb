const sorters = {
  rating: (a, b) => b.avgRating - a.avgRating,
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

export const filterSpots = (spots, query, sort) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = spots.filter((spot) => {
    const text = `${spot.name} ${spot.city} ${spot.state} ${spot.country}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return sorters[sort] ? matches.sort(sorters[sort]) : matches;
};
