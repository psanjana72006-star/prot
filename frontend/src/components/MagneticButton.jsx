import { useRef } from 'react';
import { useMagnetic } from '../hooks/useMagnetic';

/**
 * A link or button that is pulled toward the cursor.
 * Renders <a> when href is given, otherwise <button>.
 */
export default function MagneticButton({ href, children, className = 'sticker-btn', strength, cursor, ...rest }) {
  const ref = useRef(null);
  useMagnetic(ref, strength);
  const Tag = href ? 'a' : 'button';
  return (
    <Tag ref={ref} href={href} className={className} data-cursor={cursor} {...rest}>
      {children}
    </Tag>
  );
}
