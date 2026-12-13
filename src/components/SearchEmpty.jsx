export default function SearchEmpty({ visible, children = 'No movies or TV shows found matching your search.' }) {
  if (!visible) return null;
  return <p className="search-empty" role="status">{children}</p>;
}
