export default function GalleryPage() {
  return (
    <section className="container page section static-page">
      <div className="page-heading">
        <p className="eyebrow">LALOONA COLLECTION</p>
        <h1>Crafted in Detail</h1>
        <p>A glimpse into Laloona Collection.</p>
      </div>
      <div className="gallery-mosaic">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <img
            key={item}
            loading="lazy"
            src={
              item % 3 === 0
                ? "/images/peshawari-chappal.jpg"
                : item % 3 === 1
                ? "/images/black-chappal.jpg"
                : "/images/royal-brown.jpg"
            }
            alt="Laloona leather footwear"
          />
        ))}
      </div>
    </section>
  );
}
