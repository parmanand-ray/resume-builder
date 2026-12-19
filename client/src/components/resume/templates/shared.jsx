// Templates ka common component: link ho to <a>, warna <span>.
// PDF me bhi links clickable rehte hain
export const MaybeLink = ({ href, children, className = "", style }) =>
  href ? (
    <a href={href} target="_blank" rel="noreferrer" className={className} style={style}>
      {children}
    </a>
  ) : (
    <span className={className} style={style}>
      {children}
    </span>
  );

