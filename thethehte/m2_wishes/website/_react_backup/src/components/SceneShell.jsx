// Common layout wrapper for a scene: kicker, title, and centered content.
export default function SceneShell({ kicker, title, children, className = '' }) {
  return (
    <div className={`scene ${className}`}>
      <div className="scene__head">
        {kicker && <p className="scene__kicker">{kicker}</p>}
        {title && <h1 className="scene__title">{title}</h1>}
      </div>
      <div className="scene__body">{children}</div>
    </div>
  );
}
