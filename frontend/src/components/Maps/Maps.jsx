// OpenStreetMap's own embed: no API key and nothing loads until it is near the viewport.
const Maps = ({ lat, lng, name }) => {
  const [y, x] = [Number(lat), Number(lng)];
  const bbox = [x - 0.2, y - 0.1, x + 0.2, y + 0.1].join(",");
  return (
    <iframe
      className="map"
      title={`Map showing ${name}`}
      loading="lazy"
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${y},${x}`}
    />
  );
};

export default Maps;
