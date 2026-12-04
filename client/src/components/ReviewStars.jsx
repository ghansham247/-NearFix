// Read-only stars:  <ReviewStars value={4.5} />
// Interactive:      <ReviewStars value={rating} onChange={setRating} />
export default function ReviewStars({ value = 0, onChange, size = 18 }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value >= n - 0.25;
        const half = !filled && value >= n - 0.75;
        const cls = filled ? 'star on' : half ? 'star half' : 'star';
        return onChange ? (
          <button type="button" key={n} className={`${cls} star-btn`} onClick={() => onChange(n)} aria-label={`${n} star`}>★</button>
        ) : (
          <span key={n} className={cls}>★</span>
        );
      })}
    </span>
  );
}
