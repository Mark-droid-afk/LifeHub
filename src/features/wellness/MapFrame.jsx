export const Frame = ({ title, src }) => (
  <iframe
    className="map"
    title={title}
    src={src}
    loading="lazy"
    referrerPolicy="no-referrer-when-downgrade"
  />
)
