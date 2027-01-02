export function serializePitch(pitch) {
  if (!pitch) return null;
  return {
    id: pitch._id.toString(),
    name: pitch.name,
    description: pitch.description,
    location: pitch.location,
    address: pitch.address,
    city: pitch.city,
    state: pitch.state,
    coordinates: pitch.coordinates,
    pricePerHour: pitch.pricePerHour,
    capacity: pitch.capacity,
    pitchType: pitch.pitchType,
    surfaceType: pitch.surfaceType,
    facilities: pitch.facilities,
    images: pitch.images,
    isAvailable: pitch.isAvailable,
    owner: pitch.owner?.toString(),
    createdAt: pitch.createdAt,
    updatedAt: pitch.updatedAt,
  };
}

export function serializeMatch(match) {
  if (!match) return null;
  
  const kickoffDate = match.kickoffAt ? new Date(match.kickoffAt) : null;
  const kickoffTime = kickoffDate ? kickoffDate.toTimeString().slice(0, 5) : null;
  const matchDate = kickoffDate ? kickoffDate.toISOString().split('T')[0] : null;
  
  const minPrice = match.ticketCategories.length > 0 
    ? Math.min(...match.ticketCategories.map(c => c.price))
    : 0;
  
  return {
    id: match._id.toString(),
    homeTeam: match.homeTeam?.name || '',
    homeBadge: match.homeTeam?.logo || '',
    awayTeam: match.awayTeam?.name || '',
    awayBadge: match.awayTeam?.logo || '',
    competition: match.competition,
    stadium: match.stadium,
    location: match.location,
    matchDate,
    kickoffTime,
    kickoffAt: match.kickoffAt,
    description: match.description,
    bannerImage: match.bannerImage,
    status: match.status,
    ticketCategories: match.ticketCategories.map(cat => ({
      id: cat._id?.toString() || `${match._id}-${cat.name}`,
      name: cat.name,
      price: cat.price,
      totalQuantity: cat.totalQuantity,
      availableQuantity: cat.availableQuantity,
    })),
    minPrice,
    createdAt: match.createdAt,
    updatedAt: match.updatedAt,
  };
}
