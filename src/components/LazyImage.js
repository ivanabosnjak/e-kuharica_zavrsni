import { useEffect, useRef, useState } from "react";

export default function LazyImage({ src, alt, ...props }) {
  const imgRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.disconnect();
      }
    });

    if (imgRef.current) observer.observe(imgRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <img
      ref={imgRef}
      src={isVisible ? src : null}
      alt={alt}
      {...props}
      style={{ minHeight: "240px", background: "#eee", ...props.style }}
    />
  );
}
